import { apiRequest } from "./queryClient";
import type { MarketIndex, MarketMovers, StockData, AIAnalysis } from "@/types/trading";

export const tradingApi = {
  // Market data
  async getMarketIndices(): Promise<MarketIndex[]> {
    const response = await apiRequest("GET", "/api/market/indices");
    return response.json();
  },

  async getMarketMovers(): Promise<MarketMovers> {
    const response = await apiRequest("GET", "/api/market/movers");
    return response.json();
  },

  async getStockData(ticker: string): Promise<StockData> {
    const response = await apiRequest("GET", `/api/stock/${ticker}`);
    return response.json();
  },

  // AI Analysis
  async analyzeStock(ticker: string, apiKey: string): Promise<{ analysis: AIAnalysis; id: string }> {
    const response = await apiRequest("POST", "/api/analyze", {
      ticker,
      apiKey
    });
    return response.json();
  },

  async chatWithAI(message: string, apiKey: string): Promise<{ message: string }> {
    const response = await apiRequest("POST", "/api/analyze", {
      message,
      apiKey
    });
    return response.json();
  },

  // Chat sessions
  async getChatSessions() {
    const response = await apiRequest("GET", "/api/chat/sessions");
    return response.json();
  },

  async createChatSession(title: string) {
    const response = await apiRequest("POST", "/api/chat/sessions", {
      title,
      userId: "demo-user" // For demo purposes
    });
    return response.json();
  },

  async deleteChatSession(id: string) {
    const response = await apiRequest("DELETE", `/api/chat/sessions/${id}`);
    return response.json();
  },

  // Chat messages
  async getChatMessages(sessionId: string) {
    const response = await apiRequest("GET", `/api/chat/sessions/${sessionId}/messages`);
    return response.json();
  },

  async createChatMessage(sessionId: string, role: string, content: string, ticker?: string) {
    const response = await apiRequest("POST", "/api/chat/messages", {
      sessionId,
      role,
      content,
      ticker
    });
    return response.json();
  },

  // Stock analyses
  async getStockAnalyses(ticker?: string) {
    const url = ticker ? `/api/analyses?ticker=${ticker}` : "/api/analyses";
    const response = await apiRequest("GET", url);
    return response.json();
  },

  // Settings
  async getUserSettings(userId: string) {
    const response = await apiRequest("GET", `/api/settings/${userId}`);
    return response.json();
  },

  async saveUserSettings(settings: any) {
    const response = await apiRequest("POST", "/api/settings", {
      ...settings,
      userId: "demo-user" // For demo purposes
    });
    return response.json();
  },

  // Portfolio Management
  async getPortfolioPositions(userId: string) {
    const response = await apiRequest("GET", `/api/portfolio/${userId}`);
    return response.json();
  },

  async createPortfolioPosition(position: any) {
    const response = await apiRequest("POST", "/api/portfolio", {
      ...position,
      userId: "demo-user"
    });
    return response.json();
  },

  async updatePortfolioPosition(positionId: string, updates: any) {
    const response = await apiRequest("PATCH", `/api/portfolio/${positionId}`, updates);
    return response.json();
  },

  async closePosition(positionId: string) {
    const response = await apiRequest("DELETE", `/api/portfolio/${positionId}`);
    return response.json();
  },

  // Trading Signals
  async getTradingSignals(positionId?: string) {
    const url = positionId ? `/api/signals?positionId=${positionId}` : "/api/signals";
    const response = await apiRequest("GET", url);
    return response.json();
  },

  async generateTradingSignal(positionId: string, apiKey: string) {
    const response = await apiRequest("POST", "/api/signals", {
      positionId,
      apiKey
    });
    return response.json();
  },

  // Screenshot Analysis
  async analyzeScreenshot(imageBase64: string, apiKey: string) {
    const response = await apiRequest("POST", "/api/analyze-screenshot", {
      image: imageBase64,
      apiKey
    });
    return response.json();
  }
};
