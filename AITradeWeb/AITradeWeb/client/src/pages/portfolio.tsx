import { PortfolioPositions } from "@/components/portfolio-positions";

export default function Portfolio() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Portfolio</h2>
        <p className="text-gray-600">Verwalten Sie Ihr Trading-Portfolio mit Live-Updates</p>
      </div>
      
      <PortfolioPositions />
    </div>
  );
}
