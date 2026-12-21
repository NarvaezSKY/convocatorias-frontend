import {heroui} from "@heroui/theme"

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    './src/layouts/**/*.{js,ts,jsx,tsx,mdx}',
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        success: "#39A900",
        warning: "#ffc30d",
        secondary: "#71277b",
        primary: "#4fe5fb",
      },
    },
  },
  darkMode: "class",
  plugins: [heroui({
    themes: {
      light: {
        colors: {
          test: "#ffffff",
          canvas: "#f4f4f5",
          primary: { DEFAULT: "#4fe5fb", foreground: "#01314d" },
          secondary: { DEFAULT: "#71277b", foreground: "#ffffff" },
          warning: { DEFAULT: "#ffc30d", foreground: "#01314d" },
          accent: { DEFAULT: "#01314d", foreground: "#ffffff" },
        },
      },
      dark: {
        colors: {
          test: "#27272b",
          content1: "#27272b",
          canvas: "#1d1d20",
          primary: { DEFAULT: "#4fe5fb", foreground: "#01314d" },
          secondary: { DEFAULT: "#71277b", foreground: "#ffffff" },
          warning: { DEFAULT: "#ffc30d", foreground: "#01314d" },
          accent: { DEFAULT: "#01314d", foreground: "#ffffff" },
        },
      },
    },
  })],
}
