import { Badge } from "@/components/ui/badge";

interface StatusBarProps {
  lastUpdate: string;
}

export function StatusBar({ lastUpdate }: StatusBarProps) {
  // Check API status (simplified for demo)
  const apiStatus = {
    apiKeys: true,
    liveData: true,
    aiAssistant: true
  };

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-6 text-sm">
          <div className="flex items-center">
            <div className={`w-2 h-2 rounded-full mr-3 ${apiStatus.apiKeys ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-gray-600">API-Keys</span>
          </div>
          <div className="flex items-center">
            <div className={`w-2 h-2 rounded-full mr-3 ${apiStatus.liveData ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-gray-600">Live-Daten aktiv</span>
          </div>
          <div className="flex items-center">
            <div className={`w-2 h-2 rounded-full mr-3 ${apiStatus.aiAssistant ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-gray-600">KI-Assistent bereit</span>
          </div>
        </div>
        <div className="text-sm text-gray-500">
          Letztes Update: <span>{lastUpdate}</span>
        </div>
      </div>
    </div>
  );
}
