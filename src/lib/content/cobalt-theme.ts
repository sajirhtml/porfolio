const INK = "#2B36C4";
const SOFT = "#535DCF";

/** Monochrome cobalt Shiki theme: structure through weight and italics, never extra hues. */
export const cobaltTheme = {
  name: "academy-cobalt",
  type: "light" as const,
  colors: { "editor.background": "#F3F1EA", "editor.foreground": INK },
  tokenColors: [
    { settings: { foreground: INK } },
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: SOFT, fontStyle: "italic" } },
    { scope: ["string", "string.template", "constant.other.symbol"], settings: { foreground: SOFT } },
    { scope: ["keyword", "storage", "storage.type", "keyword.control"], settings: { foreground: INK, fontStyle: "bold" } },
    { scope: ["entity.name.function", "support.function"], settings: { foreground: INK, fontStyle: "underline" } },
    { scope: ["constant.numeric", "constant.language"], settings: { foreground: SOFT, fontStyle: "bold" } },
    { scope: ["entity.name.type", "support.type", "entity.name.class"], settings: { foreground: INK, fontStyle: "italic" } },
  ],
};
