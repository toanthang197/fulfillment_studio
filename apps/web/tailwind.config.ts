import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#020617"
      },
      backgroundImage: {
        hero: "radial-gradient(circle at top, rgba(34,211,238,0.22), transparent 30%), radial-gradient(circle at 20% 20%, rgba(14,165,233,0.2), transparent 20%), linear-gradient(180deg, #020617 0%, #020817 100%)"
      },
      boxShadow: {
        glow: "0 10px 40px rgba(34, 211, 238, 0.14)"
      }
    }
  },
  plugins: []
} satisfies Config;
