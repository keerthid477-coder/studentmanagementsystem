/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#16222a",
        paper: "#f6f5f1",
        brand: { DEFAULT: "#0f766e", dark: "#0b5a54", soft: "#d9eeeb" },
      },
    },
  },
  plugins: [],
};
