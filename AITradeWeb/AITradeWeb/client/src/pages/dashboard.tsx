import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { MarketIndices } from "@/components/dashboard/market-indices";
import { TopMovers } from "@/components/dashboard/top-movers";
import { ImportantStocks } from "@/components/dashboard/important-stocks";
import { useAutoUpdate } from "@/hooks/use-auto-update";

export default function Dashboard() {
  const [lastUpdate, setLastUpdate] = useState(new Date().toLocaleTimeString('de-DE'));
  
  // Auto-update market data every 60 seconds
  const { forceUpdate } = useAutoUpdate(60000, true);

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date().toLocaleTimeString('de-DE'));
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Marktübersicht</h2>
        <div className="flex items-center text-sm text-gray-500">
          <Badge variant="secondary" className="mr-3">Live-Daten</Badge>
          <span>Letztes Update: {lastUpdate}</span>
        </div>
      </div>

      {/* Market Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <MarketIndices />
        <TopMovers type="gainers" title="Top Gewinner" />
        <TopMovers type="losers" title="Top Verlierer" />
      </div>

      {/* Important Stocks Section */}
      <ImportantStocks />
    </div>
  );
}
