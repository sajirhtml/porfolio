import fs from "node:fs";
import path from "node:path";
import type { SceneConfig } from "@content/scenes";

/** Reads a layer's aspect ratio from its STPL header (bytes 12–15). */
function aspectOf(src: string): number {
  try {
    const fd = fs.openSync(path.join(process.cwd(), "public", `${src}.bin`), "r");
    const head = Buffer.alloc(16);
    fs.readSync(fd, head, 0, 16, 0);
    fs.closeSync(fd);
    return head.readFloatLE(12) || 1;
  } catch {
    return 1;
  }
}

/**
 * The scene as still stipple images, positioned like the WebGL layers. Shown without JavaScript,
 * with reduced motion, or after a stage fallback; otherwise display:none so lazy images never load.
 */
export function StaticScene({ scene }: { scene: SceneConfig }) {
  return (
    <div className="static-scene pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {scene.layers.map((l) => (
        <div
          key={l.id}
          className="absolute"
          style={{
            left: `${l.anchor[0] * 100}%`,
            top: `${l.anchor[1] * 100}%`,
            height: `${l.height * 100}%`,
            aspectRatio: String(aspectOf(l.src)),
            maxWidth: l.maxWidth ? `${l.maxWidth * 100}%` : undefined,
            transform: "translate(-50%, -50%)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${l.src}.webp`} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain" />
        </div>
      ))}
    </div>
  );
}
