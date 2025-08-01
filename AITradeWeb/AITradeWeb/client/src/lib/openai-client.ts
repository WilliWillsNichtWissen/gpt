import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const MODEL = "gpt-4o";

export interface AIAnalysisRequest {
  ticker: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  previousClose: number;
  currency: string;
}

export interface AIAnalysisResponse {
  shortTerm: string;
  mediumTerm: string;
  recommendation: string;
  reasoning: string;
  confidence: number;
}

export class OpenAIClient {
  private openai: OpenAI;

  constructor(apiKey: string) {
    this.openai = new OpenAI({ apiKey });
  }

  async analyzeStock(request: AIAnalysisRequest): Promise<AIAnalysisResponse> {
    try {
      const prompt = `Analysiere die Aktie ${request.ticker} basierend auf folgenden aktuellen Daten:
        
Aktueller Kurs: ${request.currentPrice.toFixed(2)} ${request.currency}
Änderung: ${request.change.toFixed(2)} (${request.changePercent.toFixed(2)}%)
Vorheriger Schlusskurs: ${request.previousClose.toFixed(2)}

Bitte gib eine strukturierte Analyse mit folgenden Punkten auf Deutsch:

1. **Kurzfristige Prognose (1-2 Tage):**
2. **Mittelfristige Prognose (1-2 Wochen):**
3. **Handlungsempfehlung:** (KAUFEN/VERKAUFEN/HALTEN)
4. **Begründung:**

Antworte ausschließlich in JSON format mit den Feldern: shortTerm, mediumTerm, recommendation, reasoning, confidence (0-1).`;

      const response = await this.openai.chat.completions.create({
        model: MODEL,
        messages: [
          {
            role: "system",
            content: "Du bist ein erfahrener Trading-Experte und Finanzanalyst. Gib präzise, fundierte Analysen auf Deutsch. Antworte immer im JSON-Format."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 1000,
        temperature: 0.7
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error("Keine Antwort von der OpenAI API erhalten");
      }

      const analysis = JSON.parse(content) as AIAnalysisResponse;
      
      // Validate the response has required fields
      if (!analysis.shortTerm || !analysis.mediumTerm || !analysis.recommendation || !analysis.reasoning) {
        throw new Error("Unvollständige Analyse von der OpenAI API erhalten");
      }

      // Ensure confidence is between 0 and 1
      if (typeof analysis.confidence !== 'number' || analysis.confidence < 0 || analysis.confidence > 1) {
        analysis.confidence = 0.7; // Default confidence
      }

      return analysis;
      
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error("Fehler beim Parsen der KI-Antwort. Bitte versuchen Sie es erneut.");
      }
      if (error instanceof Error) {
        throw new Error(`KI-Analyse Fehler: ${error.message}`);
      }
      throw new Error("Unbekannter Fehler bei der KI-Analyse");
    }
  }

  async chatWithAI(message: string, context?: string): Promise<string> {
    try {
      const systemMessage = context 
        ? `Du bist ein erfahrener Trading-Experte und Finanzanalyst. Beantworte Fragen auf Deutsch und gib präzise, fundierte Analysen. Kontext: ${context}`
        : "Du bist ein erfahrener Trading-Experte und Finanzanalyst. Beantworte Fragen auf Deutsch und gib präzise, fundierte Analysen.";

      const response = await this.openai.chat.completions.create({
        model: MODEL,
        messages: [
          {
            role: "system",
            content: systemMessage
          },
          {
            role: "user",
            content: message
          }
        ],
        max_tokens: 1000,
        temperature: 0.7
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error("Keine Antwort von der OpenAI API erhalten");
      }

      return content;
      
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Chat-Fehler: ${error.message}`);
      }
      throw new Error("Unbekannter Fehler beim Chat mit der KI");
    }
  }

  async validateApiKey(): Promise<boolean> {
    try {
      const response = await this.openai.chat.completions.create({
        model: MODEL,
        messages: [
          {
            role: "user",
            content: "Test"
          }
        ],
        max_tokens: 1
      });

      return !!response.choices[0];
    } catch (error) {
      return false;
    }
  }
}

// Utility function to create OpenAI client with API key validation
export function createOpenAIClient(apiKey: string): OpenAIClient {
  if (!apiKey || !apiKey.startsWith('sk-')) {
    throw new Error("Ungültiger OpenAI API-Key. Der Key muss mit 'sk-' beginnen.");
  }
  
  return new OpenAIClient(apiKey);
}

// Export singleton pattern for reuse
let clientInstance: OpenAIClient | null = null;

export function getOpenAIClient(apiKey?: string): OpenAIClient {
  if (!apiKey) {
    const storedKey = localStorage.getItem('openai_api_key');
    if (!storedKey) {
      throw new Error("OpenAI API-Key ist erforderlich. Bitte geben Sie ihn in den Einstellungen ein.");
    }
    apiKey = storedKey;
  }

  if (!clientInstance || clientInstance !== clientInstance) {
    clientInstance = createOpenAIClient(apiKey);
  }

  return clientInstance;
}
