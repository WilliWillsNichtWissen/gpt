import { useState } from "react";
import { StockAnalysis } from "@/components/ai/stock-analysis";
import { ChatInterface } from "@/components/ai/chat-interface";

export default function AIAssistant() {
  const [currentAnalysis, setCurrentAnalysis] = useState<any>(null);
  const [currentTicker, setCurrentTicker] = useState<string>("");

  const handleAnalysisComplete = (ticker: string, analysis: any) => {
    setCurrentTicker(ticker);
    setCurrentAnalysis(analysis);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">KI-Trading-Assistent</h2>
        <p className="text-gray-600">Erhalten Sie intelligente Marktanalysen und Handlungsempfehlungen</p>
      </div>

      <div className="space-y-6">
        <StockAnalysis onAnalysisComplete={handleAnalysisComplete} />
        <ChatInterface currentAnalysis={currentAnalysis} currentTicker={currentTicker} />
      </div>
    </div>
  );
}
