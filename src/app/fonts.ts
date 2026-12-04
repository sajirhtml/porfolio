import { Bodoni_Moda, Inter, JetBrains_Mono, Newsreader } from "next/font/google";

// One static weight each: the variable files are more than twice the size, and the text above the fold
// waits for them on a slow phone.
export const bodoni = Bodoni_Moda({ weight: "400", subsets: ["latin"], variable: "--font-bodoni", display: "swap" });
export const newsreader = Newsreader({ weight: "400", subsets: ["latin"], variable: "--font-newsreader", display: "swap" });
export const inter = Inter({ weight: "400", subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Real bold for **strong** in posts. Same family name as above, so the browser picks it by weight and
// downloads it only when bold text is on the page. Nothing imports this: the call alone emits the face.
export const newsreaderBold = Newsreader({ weight: "700", subsets: ["latin"], display: "swap", preload: false });
export const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  preload: false, // only code blocks use it: it should not compete with the fonts above the fold
});

export const fontVariables = [bodoni, newsreader, inter, jetbrains].map((f) => f.variable).join(" ");
