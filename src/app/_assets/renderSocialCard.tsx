import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export async function renderSocialCard({ width, height }: { width: number; height: number }) {
  const root = process.cwd();
  const [rose, geistMonoBold, geistMonoRegular] = await Promise.all([
    readFile(join(root, "public/logo.svg")),
    readFile(join(root, "node_modules/geist/dist/fonts/geist-mono/GeistMono-Bold.ttf")),
    readFile(join(root, "node_modules/geist/dist/fonts/geist-mono/GeistMono-Regular.ttf"))
  ]);
  const logoSize = height;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#131313",
        color: "#fafafa",
        fontFamily: "Geist Mono",
        fontSize: 112,
        fontWeight: 700,
        lineHeight: 1
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders the SVG directly into the PNG. */}
      <img
        src={`data:image/svg+xml;base64,${rose.toString("base64")}`}
        alt=""
        width={logoSize}
        height={logoSize}
        style={{ position: "absolute", top: 0, left: (width - logoSize) / 2, opacity: 0.3 }}
      />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <div>JUN KAI</div>
        <div style={{ fontSize: 30, fontWeight: 400 }}>Software Engineer | SG, US</div>
      </div>
    </div>,
    {
      width,
      height,
      fonts: [
        { name: "Geist Mono", data: geistMonoBold, weight: 700, style: "normal" },
        { name: "Geist Mono", data: geistMonoRegular, weight: 400, style: "normal" }
      ],
      // Keep the existing image URLs without making the previous artwork immutable.
      headers: { "Cache-Control": "public, max-age=0, must-revalidate" }
    }
  );
}
