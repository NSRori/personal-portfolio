import { PortfolioShell } from "@/components/PortfolioShell";
import { PORTFOLIO_DATA } from "@/data/portfolio";

export default function HomePage() {
  return <PortfolioShell data={PORTFOLIO_DATA} />;
}
