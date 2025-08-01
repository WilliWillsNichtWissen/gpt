import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { TrendingUp, TrendingDown, X, AlertTriangle, Target, RefreshCw } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { tradingApi } from "@/lib/trading-api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PortfolioPosition {
  id: string;
  ticker: string;
  instrument: string;
  direction: "long" | "short";
  leverage: number;
  entryPrice: number;
  currentPrice: number;
  quantity: number;
  investedAmount: number;
  currentValue: number;
  pnl: number;
  pnlPercent: number;
  status: string;
  entryDate: string;
  stopLoss?: number;
  takeProfit?: number;
  notes?: string;
  screenshotUrl?: string;
  lastUpdate: string;
}

interface TradingSignal {
  id: string;
  positionId: string;
  signal: string;
  confidence: number;
  reasoning: string;
  targetPrice?: number;
  timeHorizon?: string;
  createdAt: string;
}

export function PortfolioPositions() {
  const [autoUpdateEnabled, setAutoUpdateEnabled] = useState(true);
  const { toast } = useToast();

  // Fetch portfolio positions
  const { data: positions = [], isLoading, refetch } = useQuery<PortfolioPosition[]>({
    queryKey: ["portfolio", "positions"],
    queryFn: () => tradingApi.getPortfolioPositions("demo-user"),
    refetchInterval: autoUpdateEnabled ? 30000 : false, // Update every 30 seconds
  });

  // Fetch trading signals
  const { data: signals = [] } = useQuery<TradingSignal[]>({
    queryKey: ["trading", "signals"],
    queryFn: () => tradingApi.getTradingSignals(),
    refetchInterval: autoUpdateEnabled ? 60000 : false, // Update every minute
  });

  // Close position mutation
  const closePositionMutation = useMutation({
    mutationFn: async (positionId: string) => {
      return tradingApi.closePosition(positionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      toast({
        title: "Position geschlossen",
        description: "Die Position wurde erfolgreich geschlossen.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Fehler",
        description: error.message || "Position konnte nicht geschlossen werden.",
        variant: "destructive",
      });
    }
  });

  // Generate trading signal mutation
  const generateSignalMutation = useMutation({
    mutationFn: async (position: PortfolioPosition) => {
      const apiKey = localStorage.getItem('openai_api_key');
      if (!apiKey) {
        throw new Error('OpenAI API-Key ist erforderlich');
      }
      return tradingApi.generateTradingSignal(position.id, apiKey);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trading", "signals"] });
      toast({
        title: "Signal generiert",
        description: "Ein neues Trading-Signal wurde erstellt.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Signal-Fehler",
        description: error.message || "Signal konnte nicht generiert werden.",
        variant: "destructive",
      });
    }
  });

  const getSignalForPosition = (positionId: string): TradingSignal | undefined => {
    return signals
      .filter(s => s.positionId === positionId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  };

  const formatPercent = (percent: number): string => {
    return `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`;
  };

  const getSignalBadgeVariant = (signal: string): "default" | "secondary" | "destructive" => {
    switch (signal) {
      case "exit": return "destructive";
      case "partial_exit": return "secondary";
      case "hold": return "default";
      default: return "default";
    }
  };

  const getSignalLabel = (signal: string): string => {
    const labels: Record<string, string> = {
      "hold": "Halten",
      "exit": "Aussteigen",
      "partial_exit": "Teilweise verkaufen",
      "increase": "Erhöhen"
    };
    return labels[signal] || signal;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Positionen</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-6 w-16" />
                </div>
                <div className="grid grid-cols-4 gap-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (positions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Portfolio Positionen</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Aktualisieren
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <Target className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>Keine offenen Positionen</p>
            <p className="text-sm">Fügen Sie Ihre ersten Trades über den KI-Assistenten hinzu.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const totalPnL = positions.reduce((sum, pos) => sum + pos.pnl, 0);
  const totalInvested = positions.reduce((sum, pos) => sum + pos.investedAmount, 0);
  const totalPnLPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Portfolio Positionen</CardTitle>
            <div className="flex items-center space-x-4 mt-2">
              <div className="text-sm text-gray-600">
                Gesamt P&L: <span className={`font-semibold ${totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(totalPnL)} ({formatPercent(totalPnLPercent)})
                </span>
              </div>
              <Badge variant={autoUpdateEnabled ? "default" : "secondary"}>
                {autoUpdateEnabled ? "Live-Updates aktiv" : "Updates pausiert"}
              </Badge>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAutoUpdateEnabled(!autoUpdateEnabled)}
            >
              {autoUpdateEnabled ? "Updates pausieren" : "Updates aktivieren"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Aktualisieren
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {positions.map((position) => {
            const signal = getSignalForPosition(position.id);
            const isProfit = position.pnl >= 0;
            const DirectionIcon = position.direction === "long" ? TrendingUp : TrendingDown;
            
            return (
              <div key={position.id} className="border rounded-lg p-4 space-y-3">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <DirectionIcon className={`h-5 w-5 ${position.direction === "long" ? "text-green-600" : "text-red-600"}`} />
                      <h3 className="font-semibold text-lg">{position.ticker}</h3>
                      <Badge variant="secondary">{position.instrument}</Badge>
                      {position.leverage > 1 && (
                        <Badge variant="outline">{position.leverage}x Hebel</Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(position.pnl)}
                    </div>
                    <div className={`text-sm ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
                      {formatPercent(position.pnlPercent)}
                    </div>
                  </div>
                </div>

                {/* Position Details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-gray-500">Einstieg</div>
                    <div className="font-semibold">{formatCurrency(position.entryPrice)}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Aktuell</div>
                    <div className="font-semibold">{formatCurrency(position.currentPrice)}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Menge</div>
                    <div className="font-semibold">{position.quantity}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Investiert</div>
                    <div className="font-semibold">{formatCurrency(position.investedAmount)}</div>
                  </div>
                </div>

                {/* Stop Loss / Take Profit */}
                {(position.stopLoss || position.takeProfit) && (
                  <div className="flex space-x-4 text-sm">
                    {position.stopLoss && (
                      <div>
                        <span className="text-gray-500">Stop Loss: </span>
                        <span className="font-semibold text-red-600">{formatCurrency(position.stopLoss)}</span>
                      </div>
                    )}
                    {position.takeProfit && (
                      <div>
                        <span className="text-gray-500">Take Profit: </span>
                        <span className="font-semibold text-green-600">{formatCurrency(position.takeProfit)}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Trading Signal */}
                {signal && (
                  <Alert className={`border-l-4 ${
                    signal.signal === 'exit' ? 'border-red-500 bg-red-50' :
                    signal.signal === 'hold' ? 'border-blue-500 bg-blue-50' :
                    'border-yellow-500 bg-yellow-50'
                  }`}>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <Badge variant={getSignalBadgeVariant(signal.signal)}>
                              {getSignalLabel(signal.signal)}
                            </Badge>
                            <span className="text-sm font-semibold">
                              Vertrauen: {Math.round(signal.confidence * 100)}%
                            </span>
                            {signal.timeHorizon && (
                              <span className="text-xs text-gray-500">
                                ({signal.timeHorizon})
                              </span>
                            )}
                          </div>
                          <p className="text-sm">{signal.reasoning}</p>
                          {signal.targetPrice && (
                            <p className="text-xs text-gray-600 mt-1">
                              Zielpreis: {formatCurrency(signal.targetPrice)}
                            </p>
                          )}
                        </div>
                      </div>
                    </AlertDescription>
                  </Alert>
                )}

                {/* Actions */}
                <div className="flex justify-between items-center pt-2 border-t">
                  <div className="text-xs text-gray-500">
                    Letztes Update: {new Date(position.lastUpdate).toLocaleString('de-DE')}
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => generateSignalMutation.mutate(position)}
                      disabled={generateSignalMutation.isPending}
                    >
                      {generateSignalMutation.isPending ? "Analysiere..." : "Signal generieren"}
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => closePositionMutation.mutate(position.id)}
                      disabled={closePositionMutation.isPending}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Schließen
                    </Button>
                  </div>
                </div>

                {/* Notes */}
                {position.notes && (
                  <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                    <strong>Notizen:</strong> {position.notes}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}