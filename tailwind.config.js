module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        plum: {
          DEFAULT: "#7C3AED",
          dark: "#5B21B6",
        },
        mauve: {
          light: "#F3E8FF",
          DEFAULT: "#E0C3FC",
          dark: "#A78BFA",
        },
        gray: {
          DEFAULT: "#6B7280",
        },
      },
    },
  },
  plugins: [],
};
