import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Newspaper } from "lucide-react";

export default function News() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Trading News</h2>
        <p className="text-gray-600">Aktuelle Nachrichten und Marktentwicklungen</p>
      </div>
      
      <Card className="text-center py-12">
        <CardContent>
          <Newspaper className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <CardTitle className="text-xl text-gray-900 mb-2">News-Feature</CardTitle>
          <p className="text-gray-600">Diese Funktion ist in Entwicklung und wird bald verfügbar sein.</p>
        </CardContent>
      </Card>
    </div>
  );
}
