import { useQuery } from "@tanstack/react-query";
import { tradingApi } from "@/lib/trading-api";

export function useMarketIndices() {
  return useQuery({
    queryKey: ["market", "indices"],
    queryFn: () => tradingApi.getMarketIndices(),
    refetchInterval: 60000, // 60 seconds
  });
}

export function useMarketMovers() {
  return useQuery({
    queryKey: ["market", "movers"],
    queryFn: () => tradingApi.getMarketMovers(),
    refetchInterval: 60000, // 60 seconds
  });
}

export function useStockData(ticker: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ["stock", ticker],
    queryFn: () => tradingApi.getStockData(ticker),
    enabled: enabled && !!ticker,
    refetchInterval: 60000, // 60 seconds
  });
}

export function useChatSessions() {
  return useQuery({
    queryKey: ["chat", "sessions"],
    queryFn: () => tradingApi.getChatSessions(),
  });
}

export function useChatMessages(sessionId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ["chat", "messages", sessionId],
    queryFn: () => tradingApi.getChatMessages(sessionId),
    enabled: enabled && !!sessionId,
  });
}

export function useStockAnalyses(ticker?: string) {
  return useQuery({
    queryKey: ["analyses", ticker],
    queryFn: () => tradingApi.getStockAnalyses(ticker),
  });
}

export function useUserSettings(userId: string) {
  return useQuery({
    queryKey: ["settings", userId],
    queryFn: () => tradingApi.getUserSettings(userId),
  });
}
