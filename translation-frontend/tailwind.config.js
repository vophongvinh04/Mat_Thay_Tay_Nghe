/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
  primary: "#003dff",
  blush: "#ff4fe0",
  twilight: "#7b36ff",
  sunshine: "#fefe08",
  sand: "#eef1ff",
  ink: "#0d1030",
  ivory: "#ffffff",
  midnight: "#03051a",
      },
      fontFamily: {
        oswald: ["'Oswald'", "sans-serif"],
        display: ["'Goldman'", "cursive", "Parkinsans"],
        subtitle: ["'Parkinsans'", "sans-serif"],
        sans: ["'Inter'", "'Be Vietnam Pro'", "'Segoe UI'", "sans-serif"],
      },
      boxShadow: {
        soft: "0 24px 50px -25px rgba(0,0,0,0.18)",
        panel: "0 18px 40px -28px rgba(0,0,0,0.32)",
      },
    },
  },
  plugins: [],
}

