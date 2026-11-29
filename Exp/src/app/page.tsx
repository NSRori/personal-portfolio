import { GradientLab } from "@/components/gradient-lab";
import { LOCKED_FAVORITE_PRESET } from "@/data/gradient-blocks";

export default function HomePage() {
  return <GradientLab presets={[LOCKED_FAVORITE_PRESET]} />;
}
