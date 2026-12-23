import { renderSocialCard } from "../_assets/renderSocialCard";
import { openGraphImage } from "@/lib/socialImages";

export const dynamic = "force-static";

export function GET() {
  return renderSocialCard(openGraphImage);
}
