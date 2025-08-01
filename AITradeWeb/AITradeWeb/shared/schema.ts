import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, real, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const chatSessions = pgTable("chat_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => chatSessions.id),
  role: text("role").notNull(), // 'user' | 'assistant'
  content: text("content").notNull(),
  ticker: text("ticker"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const stockAnalyses = pgTable("stock_analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ticker: text("ticker").notNull(),
  analysis: json("analysis").notNull(),
  shortTerm: text("short_term"),
  mediumTerm: text("medium_term"),
  recommendation: text("recommendation"),
  confidence: real("confidence"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userSettings = pgTable("user_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  openaiApiKey: text("openai_api_key"),
  financeApiKey: text("finance_api_key"),
  autoUpdateInterval: real("auto_update_interval").default(60),
  autoUpdateEnabled: text("auto_update_enabled").default("true"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const portfolioPositions = pgTable("portfolio_positions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  ticker: text("ticker").notNull(),
  instrument: text("instrument").notNull(), // "stock", "etf", "leverage", "crypto"
  direction: text("direction").notNull(), // "long", "short"
  leverage: real("leverage").default(1),
  entryPrice: real("entry_price").notNull(),
  currentPrice: real("current_price").notNull(),
  quantity: real("quantity").notNull(),
  investedAmount: real("invested_amount").notNull(),
  currentValue: real("current_value").notNull(),
  pnl: real("pnl").notNull(),
  pnlPercent: real("pnl_percent").notNull(),
  status: text("status").default("open"), // "open", "closed"
  entryDate: timestamp("entry_date").defaultNow(),
  exitDate: timestamp("exit_date"),
  exitPrice: real("exit_price"),
  stopLoss: real("stop_loss"),
  takeProfit: real("take_profit"),
  notes: text("notes"),
  screenshotUrl: text("screenshot_url"),
  lastUpdate: timestamp("last_update").defaultNow(),
});

export const tradingSignals = pgTable("trading_signals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  positionId: varchar("position_id").references(() => portfolioPositions.id),
  ticker: text("ticker").notNull(),
  signal: text("signal").notNull(), // "hold", "exit", "partial_exit", "increase"
  confidence: real("confidence").notNull(),
  reasoning: text("reasoning").notNull(),
  targetPrice: real("target_price"),
  timeHorizon: text("time_horizon"), // "minutes", "hours", "days"
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertChatSessionSchema = createInsertSchema(chatSessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export const insertStockAnalysisSchema = createInsertSchema(stockAnalyses).omit({
  id: true,
  createdAt: true,
});

export const insertUserSettingsSchema = createInsertSchema(userSettings).omit({
  id: true,
  updatedAt: true,
});

export const insertPortfolioPositionSchema = createInsertSchema(portfolioPositions).omit({
  id: true,
  entryDate: true,
  lastUpdate: true,
});

export const insertTradingSignalSchema = createInsertSchema(tradingSignals).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type ChatSession = typeof chatSessions.$inferSelect;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type StockAnalysis = typeof stockAnalyses.$inferSelect;
export type UserSettings = typeof userSettings.$inferSelect;
export type PortfolioPosition = typeof portfolioPositions.$inferSelect;
export type TradingSignal = typeof tradingSignals.$inferSelect;
export type InsertChatSession = z.infer<typeof insertChatSessionSchema>;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type InsertStockAnalysis = z.infer<typeof insertStockAnalysisSchema>;
export type InsertUserSettings = z.infer<typeof insertUserSettingsSchema>;
export type InsertPortfolioPosition = z.infer<typeof insertPortfolioPositionSchema>;
export type InsertTradingSignal = z.infer<typeof insertTradingSignalSchema>;
