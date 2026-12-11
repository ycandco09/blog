import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        dark: {
          bg: "#0a0c10",
          card: "#13161a",
          border: "#1f2937",
        },
        light: {
          bg: "#ffffff",
          card: "#f9fafb",
          border: "#e5e7eb",
        },
      },
      fontFamily: {
        // 使用系统字体栈：中文直接命中苹方/微软雅黑，
        // 同时去掉构建期对 Google Fonts 的依赖（国内网络经常拿不到）。
        sans: [
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "PingFang SC",
          "Hiragino Sans GB",
          "Microsoft YaHei",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "Liberation Mono",
          "monospace",
        ],
      },
      borderRadius: {
        card: "8px",
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: "none",
            pre: {
              fontFamily:
                "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
            },
            code: {
              fontFamily:
                "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
            },
          },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
} satisfies Config;
