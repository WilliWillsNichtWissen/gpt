import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertChatSessionSchema, insertChatMessageSchema, insertStockAnalysisSchema, insertUserSettingsSchema, insertPortfolioPositionSchema, insertTradingSignalSchema } from "@shared/schema";
import OpenAI from "openai";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Market data endpoint - fetches real data from Yahoo Finance
  app.get("/api/market/indices", async (req, res) => {
    try {
      const indices = ['%5EGDAXI', '%5EIXIC', '%5EGSPC']; // DAX, NASDAQ, S&P500
      const promises = indices.map(async (symbol) => {
        const response = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${symbol}`);
        const data = await response.json();
        return data;
      });
      
      const results = await Promise.all(promises);
      const formattedData = results.map((result, index) => {
        const chart = result.chart.result[0];
        const meta = chart.meta;
        const currentPrice = meta.regularMarketPrice || meta.previousClose;
        const previousClose = meta.previousClose;
        const change = currentPrice - previousClose;
        const changePercent = (change / previousClose) * 100;
        
        const symbols = ['DAX', 'NASDAQ', 'S&P 500'];
        const fullNames = ['DAX 40', 'Nasdaq 100', 'S&P 500'];
        
        return {
          symbol: symbols[index],
          name: fullNames[index],
          price: currentPrice.toFixed(2),
          change: change.toFixed(2),
          changePercent: changePercent.toFixed(2),
          currency: meta.currency
        };
      });
      
      res.json(formattedData);
    } catch (error) {
      console.error('Market data fetch error:', error);
      res.status(500).json({ error: "Failed to fetch market data" });
    }
  });

  // Top movers endpoint
  app.get("/api/market/movers", async (req, res) => {
    try {
      const tickers = ['AAPL', 'TSLA', 'NVDA', 'AMZN', 'MSFT', 'GOOGL', 'META', 'NFLX'];
      const promises = tickers.map(async (ticker) => {
        const response = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${ticker}`);
        const data = await response.json();
        return { ticker, data };
      });
      
      const results = await Promise.all(promises);
      const stocks = results.map(({ ticker, data }) => {
        const chart = data.chart.result[0];
        const meta = chart.meta;
        const currentPrice = meta.regularMarketPrice || meta.previousClose;
        const previousClose = meta.previousClose;
        const change = currentPrice - previousClose;
        const changePercent = (change / previousClose) * 100;
        
        return {
          ticker,
          name: meta.longName || ticker,
          price: currentPrice.toFixed(2),
          change: change.toFixed(2),
          changePercent: changePercent.toFixed(2),
          currency: meta.currency
        };
      });
      
      // Sort by change percent
      const gainers = stocks
        .filter(stock => parseFloat(stock.changePercent) > 0)
        .sort((a, b) => parseFloat(b.changePercent) - parseFloat(a.changePercent))
        .slice(0, 5);
      
      const losers = stocks
        .filter(stock => parseFloat(stock.changePercent) < 0)
        .sort((a, b) => parseFloat(a.changePercent) - parseFloat(b.changePercent))
        .slice(0, 5);
      
      res.json({ gainers, losers, important: stocks });
    } catch (error) {
      console.error('Market movers fetch error:', error);
      res.status(500).json({ error: "Failed to fetch market movers" });
    }
  });

  // Stock data endpoint
  app.get("/api/stock/:ticker", async (req, res) => {
    try {
      const { ticker } = req.params;
      const response = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${ticker.toUpperCase()}`);
      const data = await response.json();
      
      if (!data.chart.result[0]) {
        return res.status(404).json({ error: "Stock not found" });
      }
      
      const chart = data.chart.result[0];
      const meta = chart.meta;
      const currentPrice = meta.regularMarketPrice || meta.previousClose;
      const previousClose = meta.previousClose;
      const change = currentPrice - previousClose;
      const changePercent = (change / previousClose) * 100;
      
      // Get intraday data for chart
      const timestamps = chart.timestamp;
      const prices = chart.indicators.quote[0].close;
      const chartData = timestamps.map((timestamp: number, index: number) => ({
        time: new Date(timestamp * 1000).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
        price: prices[index]
      })).filter((point: any) => point.price !== null);
      
      const stockData = {
        ticker: ticker.toUpperCase(),
        name: meta.longName || ticker.toUpperCase(),
        price: currentPrice.toFixed(2),
        change: change.toFixed(2),
        changePercent: changePercent.toFixed(2),
        currency: meta.currency,
        chartData: chartData.slice(-20) // Last 20 data points
      };
      
      res.json(stockData);
    } catch (error) {
      console.error('Stock data fetch error:', error);
      res.status(500).json({ error: "Failed to fetch stock data" });
    }
  });

  // AI Analysis endpoint
  app.post("/api/analyze", async (req, res) => {
    try {
      const { ticker, message, apiKey } = req.body;
      
      if (!apiKey) {
        return res.status(400).json({ error: "OpenAI API key is required" });
      }
      
      const openai = new OpenAI({ apiKey });
      
      let prompt = "";
      if (ticker) {
        // Get stock data first
        const stockResponse = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${ticker.toUpperCase()}`);
        const stockData = await stockResponse.json();
        const chart = stockData.chart.result[0];
        const meta = chart.meta;
        const currentPrice = meta.regularMarketPrice || meta.previousClose;
        const previousClose = meta.previousClose;
        const change = currentPrice - previousClose;
        const changePercent = (change / previousClose) * 100;
        
        prompt = `Analysiere die Aktie ${ticker.toUpperCase()} basierend auf folgenden aktuellen Daten:
        
Aktueller Kurs: ${currentPrice.toFixed(2)} ${meta.currency}
Änderung: ${change.toFixed(2)} (${changePercent.toFixed(2)}%)
Vorheriger Schlusskurs: ${previousClose.toFixed(2)}

Bitte gib eine strukturierte Analyse mit folgenden Punkten auf Deutsch:

1. **Kurzfristige Prognose (1-2 Tage):**
2. **Mittelfristige Prognose (1-2 Wochen):**
3. **Handlungsempfehlung:** (KAUFEN/VERKAUFEN/HALTEN)
4. **Begründung:**

Antworte ausschließlich in JSON format mit den Feldern: shortTerm, mediumTerm, recommendation, reasoning, confidence (0-1).`;
      } else {
        prompt = message;
      }
      
      // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "Du bist ein erfahrener Trading-Experte und Finanzanalyst. Gib präzise, fundierte Analysen auf Deutsch. Bei JSON-Antworten nutze das response_format."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: ticker ? { type: "json_object" } : undefined,
        max_tokens: 1000
      });
      
      const content = response.choices[0].message.content;
      
      if (ticker) {
        // Parse JSON response and save analysis
        try {
          const analysis = JSON.parse(content!);
          const stockAnalysis = await storage.createStockAnalysis({
            ticker: ticker.toUpperCase(),
            analysis,
            shortTerm: analysis.shortTerm,
            mediumTerm: analysis.mediumTerm,
            recommendation: analysis.recommendation,
            confidence: analysis.confidence
          });
          
          res.json({ analysis, id: stockAnalysis.id });
        } catch (parseError) {
          console.error('JSON parse error:', parseError);
          res.json({ analysis: { reasoning: content }, raw: true });
        }
      } else {
        res.json({ message: content });
      }
      
    } catch (error) {
      console.error('AI analysis error:', error);
      res.status(500).json({ error: "Failed to generate AI analysis" });
    }
  });

  // Chat sessions
  app.get("/api/chat/sessions", async (req, res) => {
    try {
      const sessions = await storage.getChatSessions();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chat sessions" });
    }
  });

  app.post("/api/chat/sessions", async (req, res) => {
    try {
      const validatedData = insertChatSessionSchema.parse(req.body);
      const session = await storage.createChatSession(validatedData);
      res.json(session);
    } catch (error) {
      res.status(400).json({ error: "Invalid session data" });
    }
  });

  app.delete("/api/chat/sessions/:id", async (req, res) => {
    try {
      await storage.deleteChatSession(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete chat session" });
    }
  });

  // Chat messages
  app.get("/api/chat/sessions/:sessionId/messages", async (req, res) => {
    try {
      const messages = await storage.getChatMessages(req.params.sessionId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chat messages" });
    }
  });

  app.post("/api/chat/messages", async (req, res) => {
    try {
      const validatedData = insertChatMessageSchema.parse(req.body);
      const message = await storage.createChatMessage(validatedData);
      res.json(message);
    } catch (error) {
      res.status(400).json({ error: "Invalid message data" });
    }
  });

  // Stock analyses
  app.get("/api/analyses", async (req, res) => {
    try {
      const { ticker } = req.query;
      const analyses = await storage.getStockAnalyses(ticker as string);
      res.json(analyses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analyses" });
    }
  });

  // User settings
  app.get("/api/settings/:userId", async (req, res) => {
    try {
      const settings = await storage.getUserSettings(req.params.userId);
      res.json(settings || {});
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const validatedData = insertUserSettingsSchema.parse(req.body);
      const settings = await storage.upsertUserSettings(validatedData);
      res.json(settings);
    } catch (error) {
      res.status(400).json({ error: "Invalid settings data" });
    }
  });

  // Portfolio Management
  app.get("/api/portfolio/:userId", async (req, res) => {
    try {
      const positions = await storage.getPortfolioPositions(req.params.userId);
      
      // Update current prices for all positions
      const updatedPositions = await Promise.all(positions.map(async (position) => {
        try {
          const stockResponse = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${position.ticker}`);
          const stockData = await stockResponse.json();
          
          if (stockData.chart.result[0]) {
            const meta = stockData.chart.result[0].meta;
            const currentPrice = meta.regularMarketPrice || meta.previousClose;
            
            // Calculate P&L
            const currentValue = position.quantity * currentPrice;
            const pnl = currentValue - position.investedAmount;
            const pnlPercent = (pnl / position.investedAmount) * 100;
            
            // Update position
            const updatedPosition = await storage.updatePortfolioPosition(position.id, {
              currentPrice,
              currentValue,
              pnl,
              pnlPercent
            });
            
            return updatedPosition;
          }
        } catch (error) {
          console.error(`Error updating price for ${position.ticker}:`, error);
        }
        return position;
      }));
      
      res.json(updatedPositions);
    } catch (error) {
      console.error('Portfolio fetch error:', error);
      res.status(500).json({ error: "Failed to fetch portfolio" });
    }
  });

  app.post("/api/portfolio", async (req, res) => {
    try {
      const validatedData = insertPortfolioPositionSchema.parse(req.body);
      
      // Get current price for the ticker
      const stockResponse = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${validatedData.ticker}`);
      const stockData = await stockResponse.json();
      
      let currentPrice = validatedData.entryPrice;
      if (stockData.chart.result[0]) {
        const meta = stockData.chart.result[0].meta;
        currentPrice = meta.regularMarketPrice || meta.previousClose;
      }
      
      // Calculate initial values
      const currentValue = validatedData.quantity * currentPrice;
      const pnl = currentValue - validatedData.investedAmount;
      const pnlPercent = (pnl / validatedData.investedAmount) * 100;
      
      const position = await storage.createPortfolioPosition({
        ...validatedData,
        currentPrice,
        currentValue,
        pnl,
        pnlPercent,
        status: "open"
      });
      
      res.json(position);
    } catch (error) {
      console.error('Portfolio create error:', error);
      res.status(400).json({ error: "Invalid portfolio data" });
    }
  });

  app.patch("/api/portfolio/:positionId", async (req, res) => {
    try {
      const position = await storage.updatePortfolioPosition(req.params.positionId, req.body);
      res.json(position);
    } catch (error) {
      res.status(400).json({ error: "Failed to update position" });
    }
  });

  app.delete("/api/portfolio/:positionId", async (req, res) => {
    try {
      await storage.deletePortfolioPosition(req.params.positionId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to close position" });
    }
  });

  // Trading Signals
  app.get("/api/signals", async (req, res) => {
    try {
      const { positionId } = req.query;
      const signals = await storage.getTradingSignals(positionId as string);
      res.json(signals);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch signals" });
    }
  });

  app.post("/api/signals", async (req, res) => {
    try {
      const { positionId, apiKey } = req.body;
      
      if (!apiKey) {
        return res.status(400).json({ error: "OpenAI API key is required" });
      }
      
      // Get position data
      const positions = await storage.getPortfolioPositions("demo-user");
      const position = positions.find(p => p.id === positionId);
      
      if (!position) {
        return res.status(404).json({ error: "Position not found" });
      }
      
      const openai = new OpenAI({ apiKey });
      
      const prompt = `Analysiere die aktuelle Trading-Position und gib eine Handlungsempfehlung:

Position Details:
- Ticker: ${position.ticker}
- Richtung: ${position.direction === 'long' ? 'Long' : 'Short'}
- Einstiegspreis: ${position.entryPrice}
- Aktueller Preis: ${position.currentPrice}
- P&L: ${position.pnl} (${position.pnlPercent.toFixed(2)}%)
- Hebel: ${position.leverage}x

Marktkontext:
- Die Position wurde am ${new Date(position.entryDate).toLocaleDateString('de-DE')} eröffnet
- Letztes Update: ${new Date(position.lastUpdate).toLocaleString('de-DE')}

Bitte gib eine strukturierte Analyse mit folgenden Punkten auf Deutsch:

1. **Signal:** (hold/exit/partial_exit/increase)
2. **Vertrauen:** (0.0-1.0)
3. **Begründung:** Warum diese Empfehlung?
4. **Zeithorizont:** (minutes/hours/days)
5. **Zielpreis:** (optional)

Antworte ausschließlich in JSON format mit den Feldern: signal, confidence, reasoning, timeHorizon, targetPrice.`;

      // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "Du bist ein erfahrener Trading-Experte. Analysiere Positionen und gib präzise Handlungsempfehlungen. Antworte immer im JSON-Format."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 800
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error("Keine Antwort von der OpenAI API erhalten");
      }

      const analysis = JSON.parse(content);
      
      const signal = await storage.createTradingSignal({
        positionId,
        ticker: position.ticker,
        signal: analysis.signal,
        confidence: analysis.confidence,
        reasoning: analysis.reasoning,
        timeHorizon: analysis.timeHorizon,
        targetPrice: analysis.targetPrice
      });
      
      res.json(signal);
      
    } catch (error) {
      console.error('Trading signal error:', error);
      res.status(500).json({ error: "Failed to generate trading signal" });
    }
  });

  // Screenshot Analysis
  app.post("/api/analyze-screenshot", async (req, res) => {
    try {
      const { image, apiKey } = req.body;
      
      if (!apiKey) {
        return res.status(400).json({ error: "OpenAI API key is required" });
      }
      
      const openai = new OpenAI({ apiKey });
      
      const prompt = `Analysiere diesen Trading-Screenshot und extrahiere die folgenden Informationen:

1. Ticker/Symbol
2. Instrumententyp (stock/etf/leverage/crypto)
3. Richtung (long/short)
4. Hebel (falls sichtbar)
5. Einstiegspreis
6. Menge/Anzahl
7. Investierter Betrag
8. Stop Loss (falls sichtbar)
9. Take Profit (falls sichtbar)

Antworte ausschließlich in JSON format mit den Feldern: ticker, instrument, direction, leverage, entryPrice, quantity, investedAmount, stopLoss, takeProfit.

Falls bestimmte Werte nicht erkennbar sind, setze sie auf null.`;

      // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "Du bist ein Experte für die Analyse von Trading-Screenshots. Extrahiere präzise die sichtbaren Trading-Daten."
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: prompt
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${image}`
                }
              }
            ]
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 500
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error("Keine Antwort von der OpenAI API erhalten");
      }

      const tradeData = JSON.parse(content);
      res.json({ tradeData });
      
    } catch (error) {
      console.error('Screenshot analysis error:', error);
      res.status(500).json({ error: "Failed to analyze screenshot" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
