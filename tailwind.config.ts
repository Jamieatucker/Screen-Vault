import type { Config } from "tailwindcss";

function themeColor(variable: string) {
  return ({ opacityValue }: { opacityValue?: string }) => {
    if (opacityValue === undefined) {
      return `var(${variable})`;
    }
    return `color-mix(in srgb, var(${variable}) calc(${opacityValue} * 100%), transparent)`;
  };
}

const config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        lions: {
          blue: themeColor("--theme-accent"),
          "blue-dark": themeColor("--theme-accent-dark"),
          silver: themeColor("--theme-muted"),
          black: "#000000",
          white: themeColor("--theme-text"),
          navy: themeColor("--theme-bg"),
          panel: themeColor("--theme-panel"),
        },
      },
      fontFamily: {
        sans: ["Avenir Next", "Segoe UI", "Helvetica Neue", "sans-serif"],
      },
      boxShadow: {
        card: "0 10px 30px -12px color-mix(in srgb, var(--theme-accent) 45%, transparent)",
      },
    },
  },
  plugins: [],
};

export default config as unknown as Config;
