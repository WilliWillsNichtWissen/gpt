import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMarketMovers } from "@/hooks/use-market-data";
import type { Stock } from "@/types/trading";

interface TopMoversProps {
  type: 'gainers' | 'losers';
  title: string;
}

export function TopMovers({ type, title }: TopMoversProps) {
  const { data: movers, isLoading, error } = useMarketMovers();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div>
                  <Skeleton className="h-4 w-16 mb-1" />
                  <Skeleton className="h-3 w-24" />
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
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-red-500 py-4">
            Fehler beim Laden der Daten
          </div>
        </CardContent>
      </Card>
    );
  }

  const stocks = type === 'gainers' ? movers?.gainers : movers?.losers;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {stocks?.slice(0, 5).map((stock: Stock) => {
            const isPositive = parseFloat(stock.changePercent) >= 0;
            return (
              <div key={stock.ticker} className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-gray-900">{stock.ticker}</div>
                  <div className="text-sm text-gray-500">{stock.name}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900">
                    ${stock.price}
                  </div>
                  <div className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                    {isPositive ? '+' : ''}{stock.changePercent}%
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
