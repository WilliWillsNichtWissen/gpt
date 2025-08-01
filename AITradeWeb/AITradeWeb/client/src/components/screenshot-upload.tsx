import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Camera, X, TrendingUp, TrendingDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TradeData {
  ticker: string;
  instrument: "stock" | "etf" | "leverage" | "crypto";
  direction: "long" | "short";
  leverage: number;
  entryPrice: number;
  quantity: number;
  investedAmount: number;
  stopLoss?: number;
  takeProfit?: number;
  notes?: string;
}

interface ScreenshotUploadProps {
  onTradeDataExtracted: (data: TradeData, screenshotUrl: string) => void;
  onClose: () => void;
}

export function ScreenshotUpload({ onTradeDataExtracted, onClose }: ScreenshotUploadProps) {
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotUrl, setScreenshotUrl] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [manualData, setManualData] = useState<TradeData>({
    ticker: "",
    instrument: "stock",
    direction: "long",
    leverage: 1,
    entryPrice: 0,
    quantity: 0,
    investedAmount: 0,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast({
          title: "Datei zu groß",
          description: "Bitte wählen Sie ein Bild unter 10MB aus.",
          variant: "destructive",
        });
        return;
      }

      if (!file.type.startsWith('image/')) {
        toast({
          title: "Ungültiger Dateityp",
          description: "Bitte wählen Sie eine Bilddatei aus.",
          variant: "destructive",
        });
        return;
      }

      setScreenshot(file);
      const url = URL.createObjectURL(file);
      setScreenshotUrl(url);
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setScreenshot(file);
      const url = URL.createObjectURL(file);
      setScreenshotUrl(url);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const analyzeScreenshot = async () => {
    if (!screenshot) return;

    setIsAnalyzing(true);
    try {
      const apiKey = localStorage.getItem('openai_api_key');
      if (!apiKey) {
        toast({
          title: "API-Key fehlt",
          description: "Bitte geben Sie Ihren OpenAI API-Key in den Einstellungen ein.",
          variant: "destructive",
        });
        return;
      }

      // Convert image to base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        const base64Data = base64.split(',')[1];

        try {
          const response = await fetch('/api/analyze-screenshot', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              image: base64Data,
              apiKey: apiKey
            })
          });

          if (!response.ok) {
            throw new Error('Screenshot-Analyse fehlgeschlagen');
          }

          const result = await response.json();
          
          // Update manual data with extracted information
          setManualData(prev => ({
            ...prev,
            ...result.tradeData
          }));

          toast({
            title: "Screenshot analysiert",
            description: "Die Trade-Daten wurden automatisch erkannt. Bitte überprüfen Sie die Werte.",
          });
        } catch (error) {
          toast({
            title: "Analyse-Fehler",
            description: "Die Trade-Daten konnten nicht automatisch erkannt werden. Bitte geben Sie sie manuell ein.",
            variant: "destructive",
          });
        }
      };
      reader.readAsDataURL(screenshot);
    } catch (error) {
      toast({
        title: "Fehler",
        description: "Beim Analysieren des Screenshots ist ein Fehler aufgetreten.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = () => {
    if (!manualData.ticker || !manualData.entryPrice || !manualData.quantity) {
      toast({
        title: "Unvollständige Daten",
        description: "Bitte füllen Sie alle Pflichtfelder aus.",
        variant: "destructive",
      });
      return;
    }

    // Calculate invested amount if not provided
    const investedAmount = manualData.investedAmount || (manualData.entryPrice * manualData.quantity);
    
    const completeData: TradeData = {
      ...manualData,
      investedAmount,
    };

    onTradeDataExtracted(completeData, screenshotUrl);
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Trade hinzufügen</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Screenshot Upload */}
        <div className="space-y-4">
          <Label>Screenshot (Optional)</Label>
          <div
            className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-gray-400 transition-colors"
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            {screenshotUrl ? (
              <div className="space-y-4">
                <img 
                  src={screenshotUrl} 
                  alt="Screenshot" 
                  className="max-h-48 mx-auto rounded-lg"
                />
                <Button 
                  onClick={(e) => {
                    e.stopPropagation();
                    analyzeScreenshot();
                  }}
                  disabled={isAnalyzing}
                  size="sm"
                >
                  <Camera className="mr-2 h-4 w-4" />
                  {isAnalyzing ? "Analysiere..." : "Trade-Daten erkennen"}
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="h-12 w-12 text-gray-400 mx-auto" />
                <p className="text-gray-600">
                  Screenshot hier ablegen oder klicken zum Auswählen
                </p>
                <p className="text-sm text-gray-500">
                  PNG, JPG bis 10MB
                </p>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        {/* Manual Trade Data Entry */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="ticker">Ticker *</Label>
            <Input
              id="ticker"
              value={manualData.ticker}
              onChange={(e) => setManualData(prev => ({ ...prev, ticker: e.target.value.toUpperCase() }))}
              placeholder="z.B. AAPL, DAX, BTC"
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="instrument">Instrument</Label>
            <Select 
              value={manualData.instrument} 
              onValueChange={(value: any) => setManualData(prev => ({ ...prev, instrument: value }))}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="stock">Aktie</SelectItem>
                <SelectItem value="etf">ETF</SelectItem>
                <SelectItem value="leverage">Hebel-Produkt</SelectItem>
                <SelectItem value="crypto">Kryptowährung</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="direction">Richtung</Label>
            <Select 
              value={manualData.direction} 
              onValueChange={(value: any) => setManualData(prev => ({ ...prev, direction: value }))}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="long">
                  <div className="flex items-center">
                    <TrendingUp className="mr-2 h-4 w-4 text-green-600" />
                    Long
                  </div>
                </SelectItem>
                <SelectItem value="short">
                  <div className="flex items-center">
                    <TrendingDown className="mr-2 h-4 w-4 text-red-600" />
                    Short
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="leverage">Hebel</Label>
            <Input
              id="leverage"
              type="number"
              value={manualData.leverage}
              onChange={(e) => setManualData(prev => ({ ...prev, leverage: parseFloat(e.target.value) || 1 }))}
              placeholder="1"
              min="1"
              step="0.1"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="entryPrice">Einstiegspreis *</Label>
            <Input
              id="entryPrice"
              type="number"
              value={manualData.entryPrice || ""}
              onChange={(e) => setManualData(prev => ({ ...prev, entryPrice: parseFloat(e.target.value) || 0 }))}
              placeholder="0.00"
              step="0.01"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="quantity">Menge *</Label>
            <Input
              id="quantity"
              type="number"
              value={manualData.quantity || ""}
              onChange={(e) => setManualData(prev => ({ ...prev, quantity: parseFloat(e.target.value) || 0 }))}
              placeholder="0"
              step="0.001"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="stopLoss">Stop Loss</Label>
            <Input
              id="stopLoss"
              type="number"
              value={manualData.stopLoss || ""}
              onChange={(e) => setManualData(prev => ({ ...prev, stopLoss: parseFloat(e.target.value) || undefined }))}
              placeholder="0.00"
              step="0.01"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="takeProfit">Take Profit</Label>
            <Input
              id="takeProfit"
              type="number"
              value={manualData.takeProfit || ""}
              onChange={(e) => setManualData(prev => ({ ...prev, takeProfit: parseFloat(e.target.value) || undefined }))}
              placeholder="0.00"
              step="0.01"
              className="mt-1"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="notes">Notizen</Label>
          <Textarea
            id="notes"
            value={manualData.notes || ""}
            onChange={(e) => setManualData(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="Zusätzliche Informationen zum Trade..."
            className="mt-1"
          />
        </div>

        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={onClose}>
            Abbrechen
          </Button>
          <Button onClick={handleSubmit}>
            Trade hinzufügen
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}