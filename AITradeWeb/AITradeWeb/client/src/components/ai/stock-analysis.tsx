import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, TrendingUp } from "lucide-react";
import { useStockData } from "@/hooks/use-market-data";
import { useMutation } from "@tanstack/react-query";
import { tradingApi } from "@/lib/trading-api";
import { useToast } from "@/hooks/use-toast";

interface StockAnalysisProps {
  onAnalysisComplete: (ticker: string, analysis: any) => void;
}

export function StockAnalysis({ onAnalysisComplete }: StockAnalysisProps) {
  const [ticker, setTicker] = useState("");
  const [currentTicker, setCurrentTicker] = useState("");
  const { toast } = useToast();

  const { data: stockData, isLoading: isLoadingStock } = useStockData(currentTicker, !!currentTicker);

  const analyzeStockMutation = useMutation({
    mutationFn: async ({ ticker, apiKey }: { ticker: string; apiKey: string }) => {
      return tradingApi.analyzeStock(ticker, apiKey);
    },
    onSuccess: (data) => {
      onAnalysisComplete(currentTicker, data.analysis);
      toast({
        title: "Analyse abgeschlossen",
        description: `KI-Analyse für ${currentTicker} wurde erstellt.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Fehler bei der Analyse",
        description: error.message || "Die KI-Analyse konnte nicht durchgeführt werden.",
        variant: "destructive",
      });
    }
  });

  const handleAnalyze = () => {
    if (!ticker.trim()) return;
    
    const apiKey = localStorage.getItem('openai_api_key');
    if (!apiKey) {
      toast({
        title: "API-Key fehlt",
        description: "Bitte geben Sie Ihren OpenAI API-Key in den Einstellungen ein.",
        variant: "destructive",
      });
      return;
    }

    setCurrentTicker(ticker.toUpperCase());
    analyzeStockMutation.mutate({ ticker: ticker.toUpperCase(), apiKey });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAnalyze();
    }
  };

  return (
    <div className="space-y-6">
      {/* Stock Analysis Input */}
      <Card>
        <CardHeader>
          <CardTitle>Aktien-Analyse</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                value={ticker}
                onChange={(e) => setTicker(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ticker eingeben (z.B. AAPL, TSLA, NVDA)"
                className="w-full"
              />
            </div>
            <Button 
              onClick={handleAnalyze}
              disabled={analyzeStockMutation.isPending || isLoadingStock}
              className="px-6"
            >
              {analyzeStockMutation.isPending || isLoadingStock ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <TrendingUp className="mr-2 h-4 w-4" />
              )}
              Analysieren
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Current Stock Info */}
      {currentTicker && stockData && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">{stockData.name}</h3>
                <p className="text-gray-600">{stockData.ticker}</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">${stockData.price}</div>
                <div className={`text-lg ${parseFloat(stockData.changePercent) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {parseFloat(stockData.changePercent) >= 0 ? '+' : ''}{stockData.change} ({parseFloat(stockData.changePercent) >= 0 ? '+' : ''}{stockData.changePercent}%)
                </div>
              </div>
            </div>
            
            {stockData.chartData && stockData.chartData.length > 0 && (
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <div className="text-gray-500">
                  Chart wird geladen... (Chart.js Integration erforderlich)
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
