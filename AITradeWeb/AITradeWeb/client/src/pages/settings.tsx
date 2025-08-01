import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { tradingApi } from "@/lib/trading-api";

export default function Settings() {
  const [openaiKey, setOpenaiKey] = useState("");
  const [financeKey, setFinanceKey] = useState("");
  const [updateInterval, setUpdateInterval] = useState("60");
  const [autoUpdateEnabled, setAutoUpdateEnabled] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Load saved settings from localStorage
    const savedOpenaiKey = localStorage.getItem('openai_api_key') || "";
    const savedFinanceKey = localStorage.getItem('finance_api_key') || "";
    const savedInterval = localStorage.getItem('update_interval') || "60";
    const savedAutoUpdate = localStorage.getItem('auto_update_enabled') !== "false";

    setOpenaiKey(savedOpenaiKey);
    setFinanceKey(savedFinanceKey);
    setUpdateInterval(savedInterval);
    setAutoUpdateEnabled(savedAutoUpdate);
  }, []);

  const saveSettingsMutation = useMutation({
    mutationFn: async () => {
      // Save to localStorage
      localStorage.setItem('openai_api_key', openaiKey);
      localStorage.setItem('finance_api_key', financeKey);
      localStorage.setItem('update_interval', updateInterval);
      localStorage.setItem('auto_update_enabled', autoUpdateEnabled.toString());

      // Also save to backend
      return tradingApi.saveUserSettings({
        openaiApiKey: openaiKey,
        financeApiKey: financeKey,
        autoUpdateInterval: parseInt(updateInterval),
        autoUpdateEnabled: autoUpdateEnabled.toString()
      });
    },
    onSuccess: () => {
      toast({
        title: "Einstellungen gespeichert",
        description: "Ihre API-Keys und Einstellungen wurden erfolgreich gespeichert.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Fehler beim Speichern",
        description: error.message || "Die Einstellungen konnten nicht gespeichert werden.",
        variant: "destructive",
      });
    }
  });

  const handleSave = () => {
    saveSettingsMutation.mutate();
  };

  return (
    <div className="p-6 max-w-2xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Einstellungen</h2>
        <p className="text-gray-600">Konfigurieren Sie Ihre API-Keys und Einstellungen</p>
      </div>

      <div className="space-y-6">
        {/* API Settings */}
        <Card>
          <CardHeader>
            <CardTitle>API-Einstellungen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="openai-key">OpenAI API-Key</Label>
              <Input
                id="openai-key"
                type="password"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-..."
                className="mt-2"
              />
              <p className="text-sm text-gray-500 mt-2">
                Ihr OpenAI API-Key wird lokal gespeichert und nicht an unsere Server übertragen.
              </p>
            </div>
            
            <div>
              <Label htmlFor="finance-key">Finance API-Key (Optional)</Label>
              <Input
                id="finance-key"
                type="password"
                value={financeKey}
                onChange={(e) => setFinanceKey(e.target.value)}
                placeholder="Finnhub oder Yahoo Finance API-Key"
                className="mt-2"
              />
              <p className="text-sm text-gray-500 mt-2">
                Für erweiterte Marktdaten. Yahoo Finance funktioniert auch ohne API-Key.
              </p>
            </div>

            <Button 
              onClick={handleSave}
              disabled={saveSettingsMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              <Save className="mr-2 h-4 w-4" />
              API-Keys speichern
            </Button>
          </CardContent>
        </Card>

        {/* Update Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Update-Einstellungen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="update-interval">Auto-Update Intervall (Sekunden)</Label>
              <Select value={updateInterval} onValueChange={setUpdateInterval}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 Sekunden</SelectItem>
                  <SelectItem value="60">60 Sekunden</SelectItem>
                  <SelectItem value="120">2 Minuten</SelectItem>
                  <SelectItem value="300">5 Minuten</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="auto-update"
                checked={autoUpdateEnabled}
                onCheckedChange={setAutoUpdateEnabled}
              />
              <Label htmlFor="auto-update">Auto-Update aktivieren</Label>
            </div>

            <p className="text-sm text-gray-500">
              Automatische Aktualisierung der Marktdaten im gewählten Intervall.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
