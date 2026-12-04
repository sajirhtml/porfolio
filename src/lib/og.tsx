import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

const INK = "#2B36C4";
const PAPER = "#FBFAF6";

let bodoni: Promise<Buffer> | undefined;
export const loadBodoni = () => (bodoni ??= readFile(path.join(process.cwd(), "src/assets/fonts/BodoniModa-Regular.woff")));

/** The hero's stippled Arch of Constantine, as a data URL. */
let arch: Promise<string> | undefined;
const loadArch = () =>
  (arch ??= readFile(path.join(process.cwd(), "src/assets/og-arch.png")).then((b) => `data:image/png;base64,${b.toString("base64")}`));

/** Paper card, double cobalt rule frame, the stippled arch faint behind a Bodoni title: the site's link preview. */
export async function renderOg({ kicker, title }: { kicker: string; title: string }): Promise<ImageResponse> {
  const archSrc = await loadArch();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: PAPER, padding: 36 }}>
        <div style={{ flex: 1, display: "flex", border: `2px solid ${INK}`, padding: 8 }}>
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              border: `1px solid ${INK}`,
              color: INK,
              padding: "0 80px",
              textAlign: "center",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- satori renders plain <img> only */}
            <img
              src={archSrc}
              alt=""
              width={692}
              height={536}
              style={{ position: "absolute", left: 207, top: 0, opacity: 0.2 }}
            />
            <div style={{ fontSize: 26, letterSpacing: 8, textTransform: "uppercase" }}>{kicker}</div>
            <div style={{ fontSize: title.length > 40 ? 64 : 88, lineHeight: 1.05, marginTop: 28 }}>{title}</div>
          </div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Bodoni Moda", data: await loadBodoni(), style: "normal", weight: 400 }] },
  );
}
