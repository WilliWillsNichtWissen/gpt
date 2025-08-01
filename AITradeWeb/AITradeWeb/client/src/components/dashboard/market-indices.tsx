import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMarketIndices } from "@/hooks/use-market-data";
import type { MarketIndex } from "@/types/trading";

export function MarketIndices() {
  const { data: indices, isLoading, error } = useMarketIndices();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Wichtige Indizes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div>
                  <Skeleton className="h-4 w-16 mb-1" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <div className="text-right">
                  <Skeleton className="h-4 w-20 mb-1" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Wichtige Indizes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-red-500 py-4">
            Fehler beim Laden der Marktdaten
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Wichtige Indizes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {indices?.map((index: MarketIndex) => {
            const isPositive = parseFloat(index.changePercent) >= 0;
            return (
              <div key={index.symbol} className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-gray-900">{index.symbol}</div>
                  <div className="text-sm text-gray-500">{index.name}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900">
                    {index.price}
                  </div>
                  <div className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                    {isPositive ? '+' : ''}{index.change} ({isPositive ? '+' : ''}{index.changePercent}%)
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
