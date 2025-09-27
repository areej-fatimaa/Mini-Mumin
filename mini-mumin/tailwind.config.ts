import type { Config } from "tailwindcss";
import colors from "tailwindcss/colors";
import plugin from "@mertasan/tailwindcss-variables";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "var(--primary)",
        background: "var(--background)",
        text: "var(--text)",
        contrast: "var(--contrast)", 
        highlight: "var(--highlight)", 
      },
    },
  },
  plugins: [
    plugin({
      variables: {
        default: {
          "--primary": colors.blue[600],
          "--background": colors.white,
          "--text": colors.gray[900],
          "--contrast": colors.white, 
          "--highlight": colors.blue[500],
        },
        dark: {
          "--primary": colors.blue[300],
          "--background": colors.gray[900],
          "--text": colors.white,
          "--contrast": colors.black,
          "--highlight": colors.blue[400],
        },
        sepia: {
          "--primary": colors.amber[700],
          "--background": colors.stone[200],
          "--text": colors.stone[800],
          "--contrast": colors.white,
          "--highlight": colors.amber[600],
        },
      },
    }),
  ],
};

export default config;
