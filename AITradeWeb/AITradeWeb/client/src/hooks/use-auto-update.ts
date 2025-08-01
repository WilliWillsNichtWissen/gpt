import { useEffect, useRef } from "react";
import { queryClient } from "@/lib/queryClient";

export function useAutoUpdate(interval: number = 60000, enabled: boolean = true) {
  const intervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (!enabled) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = undefined;
      }
      return;
    }

    const updateMarketData = () => {
      // Invalidate market data queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: ["market"] });
      queryClient.invalidateQueries({ queryKey: ["stock"] });
    };

    intervalRef.current = setInterval(updateMarketData, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [interval, enabled]);

  return {
    forceUpdate: () => {
      queryClient.invalidateQueries({ queryKey: ["market"] });
      queryClient.invalidateQueries({ queryKey: ["stock"] });
    }
  };
}
