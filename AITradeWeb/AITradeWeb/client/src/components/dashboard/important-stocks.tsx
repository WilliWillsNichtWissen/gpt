import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMarketMovers } from "@/hooks/use-market-data";
import type { Stock } from "@/types/trading";

export function ImportantStocks() {
  const { data: movers, isLoading, error } = useMarketMovers();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Wichtige Aktien</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="p-4 border border-gray-200 rounded-lg">
                <Skeleton className="h-4 w-16 mb-1" />
                <Skeleton className="h-3 w-20 mb-2" />
                <Skeleton className="h-4 w-18 mb-1" />
                <Skeleton className="h-3 w-16" />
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
          <CardTitle>Wichtige Aktien</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-red-500 py-4">
            Fehler beim Laden der Aktien-Daten
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Wichtige Aktien</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {movers?.important?.slice(0, 10).map((stock: Stock) => {
            const isPositive = parseFloat(stock.changePercent) >= 0;
            return (
              <div 
                key={stock.ticker} 
                className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="font-semibold text-gray-900">{stock.ticker}</div>
                <div className="text-xs text-gray-500 mb-2 truncate">{stock.name}</div>
                <div className="font-semibold text-gray-900">${stock.price}</div>
                <div className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {isPositive ? '+' : ''}{stock.change} ({isPositive ? '+' : ''}{stock.changePercent}%)
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
