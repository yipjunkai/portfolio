import { renderSocialCard } from "../_assets/renderSocialCard";
import { twitterImage } from "@/lib/socialImages";

export const dynamic = "force-static";

export function GET() {
  return renderSocialCard(twitterImage);
}
