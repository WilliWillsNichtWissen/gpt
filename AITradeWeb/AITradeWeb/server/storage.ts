import { 
  type User, 
  type InsertUser, 
  type ChatSession, 
  type ChatMessage, 
  type StockAnalysis, 
  type UserSettings, 
  type PortfolioPosition,
  type TradingSignal,
  type InsertChatSession, 
  type InsertChatMessage, 
  type InsertStockAnalysis, 
  type InsertUserSettings,
  type InsertPortfolioPosition,
  type InsertTradingSignal
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Chat sessions
  getChatSessions(userId?: string): Promise<ChatSession[]>;
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  deleteChatSession(id: string): Promise<void>;
  
  // Chat messages
  getChatMessages(sessionId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  
  // Stock analyses
  getStockAnalyses(ticker?: string): Promise<StockAnalysis[]>;
  createStockAnalysis(analysis: InsertStockAnalysis): Promise<StockAnalysis>;
  
  // User settings
  getUserSettings(userId: string): Promise<UserSettings | undefined>;
  upsertUserSettings(settings: InsertUserSettings): Promise<UserSettings>;
  
  // Portfolio positions
  getPortfolioPositions(userId: string): Promise<PortfolioPosition[]>;
  createPortfolioPosition(position: InsertPortfolioPosition): Promise<PortfolioPosition>;
  updatePortfolioPosition(id: string, updates: Partial<InsertPortfolioPosition>): Promise<PortfolioPosition>;
  deletePortfolioPosition(id: string): Promise<void>;
  
  // Trading signals
  getTradingSignals(positionId?: string): Promise<TradingSignal[]>;
  createTradingSignal(signal: InsertTradingSignal): Promise<TradingSignal>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private chatSessions: Map<string, ChatSession>;
  private chatMessages: Map<string, ChatMessage>;
  private stockAnalyses: Map<string, StockAnalysis>;
  private userSettings: Map<string, UserSettings>;
  private portfolioPositions: Map<string, PortfolioPosition>;
  private tradingSignals: Map<string, TradingSignal>;

  constructor() {
    this.users = new Map();
    this.chatSessions = new Map();
    this.chatMessages = new Map();
    this.stockAnalyses = new Map();
    this.userSettings = new Map();
    this.portfolioPositions = new Map();
    this.tradingSignals = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getChatSessions(userId?: string): Promise<ChatSession[]> {
    return Array.from(this.chatSessions.values())
      .filter(session => !userId || session.userId === userId)
      .sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());
  }

  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const id = randomUUID();
    const now = new Date();
    const session: ChatSession = { 
      ...insertSession, 
      id, 
      userId: insertSession.userId || null,
      createdAt: now,
      updatedAt: now
    };
    this.chatSessions.set(id, session);
    return session;
  }

  async deleteChatSession(id: string): Promise<void> {
    this.chatSessions.delete(id);
    // Also delete related messages
    Array.from(this.chatMessages.entries()).forEach(([messageId, message]) => {
      if (message.sessionId === id) {
        this.chatMessages.delete(messageId);
      }
    });
  }

  async getChatMessages(sessionId: string): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(message => message.sessionId === sessionId)
      .sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = { 
      ...insertMessage, 
      id, 
      sessionId: insertMessage.sessionId || null,
      ticker: insertMessage.ticker || null,
      createdAt: new Date()
    };
    this.chatMessages.set(id, message);
    
    // Update session's updatedAt
    if (insertMessage.sessionId) {
      const session = this.chatSessions.get(insertMessage.sessionId);
      if (session) {
        session.updatedAt = new Date();
        this.chatSessions.set(insertMessage.sessionId, session);
      }
    }
    
    return message;
  }

  async getStockAnalyses(ticker?: string): Promise<StockAnalysis[]> {
    return Array.from(this.stockAnalyses.values())
      .filter(analysis => !ticker || analysis.ticker === ticker)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  async createStockAnalysis(insertAnalysis: InsertStockAnalysis): Promise<StockAnalysis> {
    const id = randomUUID();
    const analysis: StockAnalysis = { 
      ...insertAnalysis, 
      id, 
      shortTerm: insertAnalysis.shortTerm || null,
      mediumTerm: insertAnalysis.mediumTerm || null,
      recommendation: insertAnalysis.recommendation || null,
      confidence: insertAnalysis.confidence || null,
      createdAt: new Date()
    };
    this.stockAnalyses.set(id, analysis);
    return analysis;
  }

  async getUserSettings(userId: string): Promise<UserSettings | undefined> {
    return Array.from(this.userSettings.values()).find(
      settings => settings.userId === userId
    );
  }

  async upsertUserSettings(insertSettings: InsertUserSettings): Promise<UserSettings> {
    const existing = await this.getUserSettings(insertSettings.userId!);
    if (existing) {
      const updated: UserSettings = { 
        ...existing, 
        ...insertSettings,
        userId: insertSettings.userId || existing.userId,
        openaiApiKey: insertSettings.openaiApiKey || existing.openaiApiKey,
        financeApiKey: insertSettings.financeApiKey || existing.financeApiKey,
        autoUpdateInterval: insertSettings.autoUpdateInterval || existing.autoUpdateInterval,
        autoUpdateEnabled: insertSettings.autoUpdateEnabled || existing.autoUpdateEnabled,
        updatedAt: new Date() 
      };
      this.userSettings.set(existing.id, updated);
      return updated;
    } else {
      const id = randomUUID();
      const settings: UserSettings = { 
        ...insertSettings, 
        id,
        userId: insertSettings.userId || null,
        openaiApiKey: insertSettings.openaiApiKey || null,
        financeApiKey: insertSettings.financeApiKey || null,
        autoUpdateInterval: insertSettings.autoUpdateInterval || null,
        autoUpdateEnabled: insertSettings.autoUpdateEnabled || null,
        updatedAt: new Date() 
      };
      this.userSettings.set(id, settings);
      return settings;
    }
  }

  // Portfolio positions
  async getPortfolioPositions(userId: string): Promise<PortfolioPosition[]> {
    return Array.from(this.portfolioPositions.values())
      .filter(position => position.userId === userId)
      .sort((a, b) => new Date(b.lastUpdate || 0).getTime() - new Date(a.lastUpdate || 0).getTime());
  }

  async createPortfolioPosition(insertPosition: InsertPortfolioPosition): Promise<PortfolioPosition> {
    const id = randomUUID();
    const now = new Date();
    const position: PortfolioPosition = { 
      ...insertPosition, 
      id,
      userId: insertPosition.userId || null,
      ticker: insertPosition.ticker,
      instrument: insertPosition.instrument,
      direction: insertPosition.direction,
      leverage: insertPosition.leverage || null,
      entryPrice: insertPosition.entryPrice,
      currentPrice: insertPosition.currentPrice,
      quantity: insertPosition.quantity,
      investedAmount: insertPosition.investedAmount,
      currentValue: insertPosition.currentValue,
      pnl: insertPosition.pnl,
      pnlPercent: insertPosition.pnlPercent,
      status: insertPosition.status || null,
      exitDate: insertPosition.exitDate || null,
      exitPrice: insertPosition.exitPrice || null,
      stopLoss: insertPosition.stopLoss || null,
      takeProfit: insertPosition.takeProfit || null,
      notes: insertPosition.notes || null,
      screenshotUrl: insertPosition.screenshotUrl || null,
      entryDate: now,
      lastUpdate: now
    };
    this.portfolioPositions.set(id, position);
    return position;
  }

  async updatePortfolioPosition(id: string, updates: Partial<InsertPortfolioPosition>): Promise<PortfolioPosition> {
    const existing = this.portfolioPositions.get(id);
    if (!existing) {
      throw new Error("Position not found");
    }
    
    const updated: PortfolioPosition = { 
      ...existing, 
      ...updates,
      lastUpdate: new Date() 
    };
    this.portfolioPositions.set(id, updated);
    return updated;
  }

  async deletePortfolioPosition(id: string): Promise<void> {
    this.portfolioPositions.delete(id);
    // Also delete related trading signals
    Array.from(this.tradingSignals.entries()).forEach(([signalId, signal]) => {
      if (signal.positionId === id) {
        this.tradingSignals.delete(signalId);
      }
    });
  }

  // Trading signals
  async getTradingSignals(positionId?: string): Promise<TradingSignal[]> {
    return Array.from(this.tradingSignals.values())
      .filter(signal => !positionId || signal.positionId === positionId)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  async createTradingSignal(insertSignal: InsertTradingSignal): Promise<TradingSignal> {
    const id = randomUUID();
    const signal: TradingSignal = { 
      ...insertSignal, 
      id,
      positionId: insertSignal.positionId || null,
      ticker: insertSignal.ticker,
      signal: insertSignal.signal,
      confidence: insertSignal.confidence,
      reasoning: insertSignal.reasoning,
      targetPrice: insertSignal.targetPrice || null,
      timeHorizon: insertSignal.timeHorizon || null,
      createdAt: new Date()
    };
    this.tradingSignals.set(id, signal);
    return signal;
  }
}

export const storage = new MemStorage();
