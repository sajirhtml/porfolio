import { ImageResponse } from "next/og";
import { site } from "@content/site";
import { loadBodoni } from "./og";

const INK = "#2B36C4";
const PAPER = "#FBFAF6";

/** The header's double-ringed monogram as a PNG, for the browser tab and home screens. */
export async function renderIcon(size: number): Promise<ImageResponse> {
  const ring = Math.max(2, Math.round(size / 22));
  const disc = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: size,
    borderColor: INK,
    borderStyle: "solid",
  } as const;
  return new ImageResponse(
    (
      <div style={{ ...disc, width: "100%", height: "100%", borderWidth: ring, padding: ring, background: PAPER }}>
        <div style={{ ...disc, width: "100%", height: "100%", borderWidth: ring / 2, color: INK, fontSize: size * 0.4 }}>
          {site.monogram}
        </div>
      </div>
    ),
    { width: size, height: size, fonts: [{ name: "Bodoni Moda", data: await loadBodoni(), style: "normal", weight: 400 }] },
  );
}
