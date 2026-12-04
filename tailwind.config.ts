import type { Config } from "tailwindcss";

// Single source of truth for brand colors — resolves the #FFCC00 vs #F37028
// conflict documented in frontend/README.md §2 and settled in ROADMAP.md §5.
// #F37028 (orange) is primary everywhere; #FFCC00 (yellow) is demoted to a
// narrow "breaking news" accent only.
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Brand palette sampled from the Kishamba Media logo:
        // red #E1202B, navy #101342, white.
        primary: {
          DEFAULT: "#E1202B",
          50: "#FDECED",
          100: "#FAD1D3",
          200: "#F4A3A7",
          300: "#EE747B",
          400: "#E8464F",
          500: "#E1202B", // brand red
          600: "#C01A24",
          700: "#9C151D",
          800: "#771016",
          900: "#520B0F",
        },
        secondary: {
          DEFAULT: "#101342", // brand navy
          50: "#ECEDF5",
          100: "#D5D7E8",
          500: "#454A6E", // muted navy for meta text — 7:1 on paper
          700: "#1D2163",
          900: "#101342", // footer / masthead navy
        },
        breaking: "#E1202B", // breaking = brand red (white text on it)
        ink: "#0E1030",
        paper: "#FAFAFC",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-source-serif)", "Georgia", "serif"], // headlines/body — a news-editorial serif pairing
      },
      maxWidth: {
        container: "1280px",
      },
    },
  },
  plugins: [],
};

export default config;
