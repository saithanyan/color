/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#7f13ec',
                    dark: '#600eb3',
                    light: '#9333ea',
                },
                background: {
                    light: '#f7f6f8',
                    dark: '#191022',
                },
                ink: '#141118',
                secondary: '#d946ef',
            },
            fontFamily: {
                sans: ['Manrope', 'sans-serif'],
                heading: ['Manrope', 'sans-serif'],
                display: ['Manrope', 'sans-serif'], // Added for Landing page
            },
            letterSpacing: {
                tighter: '-0.02em',
            },
            spacing: {
                // 8pt grid system - extending default spacing
                '128': '32rem',
                '144': '36rem',
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-out',
                'slide-up': 'slideUp 0.5s ease-out',
                'float': 'float 6s ease-in-out infinite',
                'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'shimmer': 'shimmer 2s linear infinite',
                'blob': 'blob 7s infinite', // Added blob animation
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                slideUp: {
                    '0%': { opacity: '0', transform: 'translateY(20px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-20px)' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
                blob: {
                    '0%': { transform: 'translate(0px, 0px) scale(1)' },
                    '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
                    '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
                    '100%': { transform: 'translate(0px, 0px) scale(1)' },
                }
            },
            boxShadow: {
                'glow': '0 0 20px rgba(127, 19, 236, 0.3)',
                'glow-lg': '0 0 40px rgba(127, 19, 236, 0.4)',
            }
        },
    },
    plugins: [],
}
