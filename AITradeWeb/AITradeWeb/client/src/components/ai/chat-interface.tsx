import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Bot, User, Plus, Upload } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { tradingApi } from "@/lib/trading-api";
import { useToast } from "@/hooks/use-toast";
import { TradingButtons } from "@/components/trading-buttons";
import { ScreenshotUpload } from "@/components/screenshot-upload";
import { queryClient } from "@/lib/queryClient";

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatInterfaceProps {
  currentAnalysis?: any;
  currentTicker?: string;
}

export function ChatInterface({ currentAnalysis, currentTicker }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [showScreenshotUpload, setShowScreenshotUpload] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Add analysis message when new analysis is available
  useEffect(() => {
    if (currentAnalysis && currentTicker) {
      const analysisMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: `Ich habe ${currentTicker} für Sie analysiert. Hier ist meine Einschätzung:

**Kurzfristige Prognose (1-2 Tage):**
${currentAnalysis.shortTerm}

**Mittelfristige Prognose (1-2 Wochen):**
${currentAnalysis.mediumTerm}

**Handlungsempfehlung:** ${currentAnalysis.recommendation}

**Begründung:**
${currentAnalysis.reasoning}

**Vertrauenswert:** ${Math.round((currentAnalysis.confidence || 0.7) * 100)}%

*Dies ist eine KI-generierte Analyse und stellt keine Anlageberatung dar.*`,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, analysisMessage]);
    }
  }, [currentAnalysis, currentTicker]);

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const apiKey = localStorage.getItem('openai_api_key');
      if (!apiKey) {
        throw new Error('OpenAI API-Key ist erforderlich');
      }
      return tradingApi.chatWithAI(message, apiKey);
    },
    onSuccess: (response) => {
      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: response.message,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMessage]);
    },
    onError: (error: any) => {
      toast({
        title: "Chat-Fehler",
        description: error.message || "Die Nachricht konnte nicht gesendet werden.",
        variant: "destructive",
      });
    }
  });

  const addPositionMutation = useMutation({
    mutationFn: async (position: any) => {
      return tradingApi.createPortfolioPosition(position);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      toast({
        title: "Position hinzugefügt",
        description: "Die Position wurde erfolgreich zu Ihrem Portfolio hinzugefügt.",
      });
      setShowScreenshotUpload(false);
    },
    onError: (error: any) => {
      toast({
        title: "Fehler",
        description: error.message || "Position konnte nicht hinzugefügt werden.",
        variant: "destructive",
      });
    }
  });

  const handleTradingButtonClick = (prompt: string, type: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    chatMutation.mutate(prompt);
  };

  const handleTradeDataExtracted = (tradeData: any, screenshotUrl: string) => {
    addPositionMutation.mutate({
      ...tradeData,
      screenshotUrl,
      currentPrice: tradeData.entryPrice,
      currentValue: tradeData.investedAmount,
      pnl: 0,
      pnlPercent: 0
    });
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    chatMutation.mutate(inputMessage);
    setInputMessage("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="bg-gray-50 border-b">
        <CardTitle>KI-Analyse Chat</CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea className="flex-1 p-6" ref={scrollAreaRef}>
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <Bot className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>Geben Sie einen Ticker ein, um eine KI-Analyse zu starten</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <div 
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] rounded-lg px-4 py-3 ${
                    message.role === 'user' 
                      ? 'bg-blue-600 text-white ml-12' 
                      : 'bg-gray-100 text-gray-900 mr-12'
                  }`}>
                    <div className="flex items-start gap-2 mb-2">
                      {message.role === 'assistant' ? (
                        <Bot className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      ) : (
                        <User className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      )}
                      <div className="text-xs opacity-70">
                        {message.role === 'assistant' ? 'KI-Assistent' : 'Sie'}
                      </div>
                    </div>
                    <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                    <div className={`text-xs mt-2 opacity-70 ${
                      message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                      {message.timestamp.toLocaleTimeString('de-DE')}
                    </div>
                  </div>
                </div>
              ))}
              {chatMutation.isPending && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 text-gray-900 mr-12 rounded-lg px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Bot className="h-4 w-4 animate-pulse" />
                      <div className="text-sm">KI-Assistent denkt nach...</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        {/* Trading Buttons */}
        {!showScreenshotUpload && (
          <div className="border-t p-4">
            <TradingButtons onButtonClick={handleTradingButtonClick} />
          </div>
        )}

        {/* Screenshot Upload Modal */}
        {showScreenshotUpload && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <ScreenshotUpload 
              onTradeDataExtracted={handleTradeDataExtracted}
              onClose={() => setShowScreenshotUpload(false)}
            />
          </div>
        )}

        <div className="border-t p-4">
          <div className="flex gap-2 mb-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowScreenshotUpload(true)}
              className="text-xs"
            >
              <Upload className="mr-2 h-3 w-3" />
              Trade hinzufügen
            </Button>
          </div>
          <div className="flex gap-3">
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Fragen Sie den KI-Assistenten..."
              className="flex-1"
              disabled={chatMutation.isPending}
            />
            <Button 
              onClick={handleSendMessage}
              disabled={chatMutation.isPending || !inputMessage.trim()}
              size="icon"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
