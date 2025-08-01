import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  TrendingUp, 
  Bot, 
  Briefcase, 
  Newspaper, 
  Settings, 
  Plus,
  MessageSquare
} from "lucide-react";
import { useChatSessions } from "@/hooks/use-market-data";
import { useMutation } from "@tanstack/react-query";
import { tradingApi } from "@/lib/trading-api";
import { queryClient } from "@/lib/queryClient";

const menuItems = [
  { path: "/", icon: TrendingUp, label: "Dashboard" },
  { path: "/ai-assistant", icon: Bot, label: "KI-Assistent" },
  { path: "/portfolio", icon: Briefcase, label: "Portfolio" },
  { path: "/news", icon: Newspaper, label: "News" },
  { path: "/settings", icon: Settings, label: "Einstellungen" },
];

export function Sidebar() {
  const [location] = useLocation();
  const { data: chatSessions = [] } = useChatSessions();

  const createSessionMutation = useMutation({
    mutationFn: () => tradingApi.createChatSession("Neue Chat-Session"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chat", "sessions"] });
    }
  });

  const handleNewChat = () => {
    createSessionMutation.mutate();
  };

  // Check API status (simplified for demo)
  const apiStatus = {
    apiKeys: true,
    liveData: true,
    aiAssistant: true
  };

  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-xl font-bold text-white">KI Trading Hub</h1>
        <p className="text-sm text-gray-300 mt-1">Intelligenter Trading-Assistent</p>
      </div>

      {/* Status Indicators */}
      <div className="p-4 border-b border-gray-700">
        <h3 className="text-sm font-semibold mb-3 text-gray-300">Status</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center">
            <div className={`w-2 h-2 rounded-full mr-3 ${apiStatus.apiKeys ? 'bg-green-500' : 'bg-red-500'}`} />
            <span>API-Keys</span>
          </div>
          <div className="flex items-center">
            <div className={`w-2 h-2 rounded-full mr-3 ${apiStatus.liveData ? 'bg-green-500' : 'bg-red-500'}`} />
            <span>Live-Daten aktiv</span>
          </div>
          <div className="flex items-center">
            <div className={`w-2 h-2 rounded-full mr-3 ${apiStatus.aiAssistant ? 'bg-green-500' : 'bg-red-500'}`} />
            <span>KI-Assistent bereit</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            return (
              <li key={item.path}>
                <Link href={item.path}>
                  <a className={`flex items-center p-3 rounded-lg font-medium transition-colors ${
                    isActive 
                      ? 'bg-gray-700 text-white' 
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}>
                    <Icon className="mr-3 h-4 w-4" />
                    {item.label}
                  </a>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Chat History */}
      <div className="p-4 border-t border-gray-700">
        <h3 className="text-sm font-semibold mb-3 text-gray-300">Chat-Historie</h3>
        
        {chatSessions.length === 0 ? (
          <div className="text-sm text-gray-400 mb-3">
            Noch keine Chat-Sessions
          </div>
        ) : (
          <div className="space-y-2 mb-3 max-h-32 overflow-y-auto">
            {chatSessions.slice(0, 3).map((session: any) => (
              <div 
                key={session.id}
                className="text-sm text-gray-300 p-2 rounded hover:bg-gray-700 cursor-pointer flex items-center"
              >
                <MessageSquare className="h-3 w-3 mr-2" />
                <span className="truncate">{session.title}</span>
              </div>
            ))}
          </div>
        )}
        
        <Button 
          onClick={handleNewChat}
          disabled={createSessionMutation.isPending}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="mr-2 h-4 w-4" />
          Neuer Chat
        </Button>
      </div>
    </div>
  );
}
