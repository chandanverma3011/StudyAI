/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Outfit', 'sans-serif'],
            },
            colors: {
                primary: {
                    50: '#f0f9ff',
                    100: '#e0f2fe',
                    500: '#0ea5e9',
                    600: '#0284c7',
                    700: '#0369a1',
                },
                cosmic: {
                    900: '#ffffff', // White (Main Background/Card Base)
                    800: '#fdf2f8', // Pink 50 (Alt Background)
                    700: '#fce7f3', // Pink 100 (Border)
                    100: '#334155', // Slate 700 (TEXT - was Light, now Dark for contrast)
                },
                neon: {
                    cyan: '#ec4899', // Pink 500 (Primary Brand - Sakura)
                    purple: '#a855f7', // Purple 500 (Secondary)
                    blue: '#db2777', // Pink 600 (Action)
                },
                holo: {
                    teal: '#0d9488', // Teal 600 (Darker for light bg)
                    pink: '#be185d', // Pink 700
                    lime: '#d97706', // Amber 600
                },
                deep: {
                    space: '#fff1f2', // Rose 50 (Base)
                },
                glass: {
                    100: 'rgba(255, 255, 255, 0.4)', // Frosty White
                    200: 'rgba(255, 255, 255, 0.6)',
                    300: 'rgba(255, 255, 255, 0.8)',
                },
                secondary: '#475569', // Slate 600
                dark: '#ffffff',
            },
            boxShadow: {
                'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
                'neon-blue': '0 0 10px rgba(0, 242, 255, 0.5), 0 0 20px rgba(0, 242, 255, 0.3)',
                'neon-purple': '0 0 10px rgba(188, 19, 254, 0.5), 0 0 20px rgba(188, 19, 254, 0.3)',
                '3d': '0 20px 50px rgba(0,0,0,0.5)',
                'inner-light': 'inset 0 0 20px rgba(255, 255, 255, 0.05)',
            },
            animation: {
                'float': 'float 6s ease-in-out infinite',
                'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'spin-slow': 'spin 12s linear infinite',
                'gradient-x': 'gradient-x 15s ease infinite',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-20px)' },
                },
                'gradient-x': {
                    '0%, 100%': {
                        'background-size': '200% 200%',
                        'background-position': 'left center'
                    },
                    '50%': {
                        'background-size': '200% 200%',
                        'background-position': 'right center'
                    },
                },
            },
        },
    },
    plugins: [],
}
