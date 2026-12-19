import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";

export const resumeTheme = defineTheme({
  name: "resume",
  extends: neutralTheme,
  typography: {
    body: {
      family: "var(--font-sans)",
      fallbacks: "system-ui, -apple-system, sans-serif",
    },
    heading: {
      family: "var(--font-sans)",
      fallbacks: "system-ui, -apple-system, sans-serif",
    },
    code: {
      family: "var(--font-mono)",
      fallbacks: "ui-monospace, SFMono-Regular, Menlo, monospace",
    },
  },
  tokens: {
    "--color-accent": ["#618764", "#9cb080"],
    "--color-accent-muted": ["rgba(97, 135, 100, 0.16)", "rgba(156, 176, 128, 0.2)"],
    "--color-on-accent": ["#f2f6ee", "#1e282c"],
    "--color-background-body": ["#f2f6ee", "#273338"],
    "--color-background-surface": ["#ffffff", "#1e282c"],
    "--color-background-card": ["#ffffff", "#1e282c"],
    "--color-background-popover": ["#ffffff", "#1e282c"],
    "--color-background-muted": ["#e6ede1", "#23473b"],
    "--color-border": ["rgba(97, 135, 100, 0.35)", "rgba(97, 135, 100, 0.35)"],
    "--color-border-emphasized": ["#618764", "#618764"],
    "--color-text-primary": ["#1e282c", "#f2f6ee"],
    "--color-text-secondary": ["#394a42", "#c5d3b4"],
    "--color-text-accent": ["#2b5748", "#9cb080"],
    "--color-icon-accent": ["#2b5748", "#9cb080"],
    "--color-success": ["#2b5748", "#9cb080"],
    "--color-on-success": ["#f2f6ee", "#1e282c"],
    "--color-text-success": ["#2b5748", "#9cb080"],
    "--color-icon-success": ["#2b5748", "#9cb080"],
  },
});

export default resumeTheme;
