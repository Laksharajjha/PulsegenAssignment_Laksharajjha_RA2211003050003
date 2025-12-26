/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: '#3b82f6', // Bright Blue
                secondary: '#1e293b', // Slate 800
                accent: '#8b5cf6', // Violet
                background: '#0f172a', // Slate 900
                surface: '#1e293b', // Slate 800
                text: '#f1f5f9', // Slate 100
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
