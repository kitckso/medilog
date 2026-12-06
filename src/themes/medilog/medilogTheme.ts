/**
 * Medilog theme: Matcha's palette and fonts with the compact type scale the
 * app's dense, mobile-first screens need. Type and density live here rather
 * than in page code, so every Astryx component stays in step.
 */
import { defineTheme } from "@astryxdesign/core/theme";
import { matchaTheme } from "@astryxdesign/theme-matcha/built";

const BODY_FALLBACKS =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export const medilogTheme = defineTheme({
  name: "medilog",
  extends: matchaTheme,

  // `typography` replaces the base config, so the font roles are repeated.
  // Base 14 / ratio 1.2 restores the compact scale the screens were designed
  // against (Matcha ships 16 / 1.25).
  typography: {
    scale: { base: 14, ratio: 1.2 },
    body: { family: "DM Sans", fallbacks: BODY_FALLBACKS },
    heading: {
      family: "Playwrite US Trad",
      fallbacks: 'Georgia, "Times New Roman", Times, serif',
    },
    code: {
      family: "JetBrains Mono",
      fallbacks: '"SF Mono", Monaco, Consolas, monospace',
    },
  },

  components: {
    // Active tab in the floating bottom nav: the original used a light accent
    // tint behind the icon and label rather than a gray surface. `muted` is
    // reserved for that one use in this app.
    "clickable-card": {
      "variant:muted": {
        backgroundColor: "var(--color-accent-muted)",
      },
    },
  },
});

export default medilogTheme;
