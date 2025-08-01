import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Clock, Calendar, Target, BarChart3 } from "lucide-react";

interface TradingButtonsProps {
  onButtonClick: (prompt: string, type: string) => void;
}

export function TradingButtons({ onButtonClick }: TradingButtonsProps) {
  const tradingButtons = [
    {
      category: "Zeithorizont",
      buttons: [
        {
          label: "Nächste Minuten",
          icon: Clock,
          prompt: "Analysiere die aktuellen Marktbewegungen für Trading-Möglichkeiten in den nächsten 5-15 Minuten. Welche Aktien oder Indizes zeigen kurzfristige Momentum-Signale?",
          type: "minutes",
          variant: "default" as const
        },
        {
          label: "Heute",
          icon: Calendar,
          prompt: "Gib mir eine Tagesanalyse für die besten Trading-Möglichkeiten heute. Welche Setups sind vielversprechend für Intraday-Trading?",
          type: "intraday",
          variant: "default" as const
        },
        {
          label: "Diese Woche",
          icon: BarChart3,
          prompt: "Analysiere die Wochencharts und gib mir Swing-Trading Möglichkeiten für diese Woche. Welche Aktien haben gute Setups?",
          type: "weekly",
          variant: "default" as const
        }
      ]
    },
    {
      category: "DAX Trading",
      buttons: [
        {
          label: "DAX Long",
          icon: TrendingUp,
          prompt: "Analysiere den DAX für Long-Positionen. Zeige mir die besten Einstiegspunkte und Hebel-Empfehlungen für bullische DAX-Trades.",
          type: "dax_long",
          variant: "default" as const
        },
        {
          label: "DAX Short",
          icon: TrendingDown,
          prompt: "Analysiere den DAX für Short-Positionen. Wo sind die besten Einstiegspunkte für bearische DAX-Trades mit Hebeln?",
          type: "dax_short",
          variant: "destructive" as const
        }
      ]
    },
    {
      category: "Hebel-Trading",
      buttons: [
        {
          label: "Niedrige Hebel (2-5x)",
          icon: Target,
          prompt: "Zeige mir konservative Hebel-Trading Möglichkeiten mit 2-5x Leverage. Welche Aktien eignen sich für sicherere gehebelte Positionen?",
          type: "low_leverage",
          variant: "secondary" as const
        },
        {
          label: "Hohe Hebel (10x+)",
          icon: Target,
          prompt: "Analysiere Möglichkeiten für hochgehebelte Trades (10x+). Welche kurzfristigen Setups rechtfertigen hohes Risiko für hohe Rendite?",
          type: "high_leverage",
          variant: "destructive" as const
        }
      ]
    }
  ];

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle>Schnell-Analyse</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {tradingButtons.map((category) => (
            <div key={category.category}>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">{category.category}</h4>
              <div className="flex flex-wrap gap-2">
                {category.buttons.map((button) => {
                  const Icon = button.icon;
                  return (
                    <Button
                      key={button.type}
                      variant={button.variant}
                      size="sm"
                      onClick={() => onButtonClick(button.prompt, button.type)}
                      className="text-xs"
                    >
                      <Icon className="mr-1 h-3 w-3" />
                      {button.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}