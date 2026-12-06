import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "./index.css";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider, useTheme } from "next-themes";
import { Theme } from "@astryxdesign/core/theme";
import App from "./App.tsx";
import ErrorBoundary from "./components/ErrorBoundary.tsx";
import { defaultThemeSlug, themes } from "./astryx-themes";

/**
 * Bridges next-themes (the Light / System / Dark setting in Settings) to
 * Astryx's Theme. The inline script in index.html applies the stored class
 * before paint, so the first render already knows the right mode and never
 * flashes the wrong palette.
 */
const ThemedApp = () => {
  const { resolvedTheme } = useTheme();
  const [initialMode] = useState<"light" | "dark">(() =>
    document.documentElement.classList.contains("dark") ? "dark" : "light",
  );
  const mode = resolvedTheme === "dark" || resolvedTheme === "light" ? resolvedTheme : initialMode;

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </Theme>
  );
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* attribute="class" pairs with the no-flash inline script in index.html. */}
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <ThemedApp />
    </ThemeProvider>
  </StrictMode>,
);
