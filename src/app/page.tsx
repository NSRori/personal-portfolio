import { StageOrchestrator } from "@/components/StageOrchestrator";
import { PORTFOLIO_DATA } from "@/data/portfolio";

export default function HomePage() {
  return <StageOrchestrator data={PORTFOLIO_DATA} />;
}
