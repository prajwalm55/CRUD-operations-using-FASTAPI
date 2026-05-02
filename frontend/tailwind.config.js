/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
      },
      keyframes: {
        "bg-pan": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "blob-a": {
          "0%, 100%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(6rem,4rem) scale(1.15)" },
        },
        "blob-b": {
          "0%, 100%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(-5rem,-3rem) scale(1.1)" },
        },
        "title-shimmer": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "app-in": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "row-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "msg-in": {
          "0%": { opacity: "0", transform: "translateY(-6px) scale(.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-120%)" },
          "100%": { transform: "translateX(120%)" },
        },
        "toast-in": {
          "0%": { opacity: "0", transform: "translateY(24px) scale(.96)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "toast-out": {
          "0%": { opacity: "1", transform: "translateY(0) scale(1)" },
          "100%": { opacity: "0", transform: "translateY(8px) scale(.96)" },
        },
        "backdrop-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "modal-in": {
          "0%": { opacity: "0", transform: "translateY(8px) scale(.95)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        "bg-pan": "bg-pan 18s ease-in-out infinite",
        "blob-a": "blob-a 20s ease-in-out infinite",
        "blob-b": "blob-b 24s ease-in-out infinite",
        "title-shimmer": "title-shimmer 6s ease-in-out infinite",
        "app-in": "app-in .8s cubic-bezier(.22,1,.36,1) both",
        "row-in": "row-in .45s cubic-bezier(.22,1,.36,1) both",
        "msg-in": "msg-in .35s cubic-bezier(.22,1,.36,1) both",
        "toast-in": "toast-in .35s cubic-bezier(.22,1,.36,1) both",
        "toast-out": "toast-out .25s ease forwards",
        "backdrop-in": "backdrop-in .25s ease both",
        "modal-in": "modal-in .35s cubic-bezier(.22,1,.36,1) both",
      },
    },
  },
  plugins: [],
};
