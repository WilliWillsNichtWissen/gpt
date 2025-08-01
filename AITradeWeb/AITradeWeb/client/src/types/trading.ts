export interface MarketIndex {
  symbol: string;
  name: string;
  price: string;
  change: string;
  changePercent: string;
  currency: string;
}

export interface Stock {
  ticker: string;
  name: string;
  price: string;
  change: string;
  changePercent: string;
  currency: string;
}

export interface StockData extends Stock {
  chartData: ChartPoint[];
}

export interface ChartPoint {
  time: string;
  price: number;
}

export interface MarketMovers {
  gainers: Stock[];
  losers: Stock[];
  important: Stock[];
}

export interface AIAnalysis {
  shortTerm: string;
  mediumTerm: string;
  recommendation: string;
  reasoning: string;
  confidence: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  ticker?: string;
  createdAt: Date;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSettings {
  openaiApiKey?: string;
  financeApiKey?: string;
  autoUpdateInterval: number;
  autoUpdateEnabled: boolean;
}
