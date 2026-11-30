// Tailwind CDN theme configuration (loaded right after the Tailwind CDN script)
tailwind.config = {
    theme: {
        extend: {
            colors: {
                burgundy: {
                    950: '#2E0910',
                    900: '#420D17',
                    800: '#581320',
                    700: '#6F1B2B',
                    600: '#8A2538',
                },
                blush: {
                    50: '#FDF5F6',
                    100: '#F9E4E7',
                    200: '#F2C7CE',
                    300: '#E5A3AF',
                    400: '#D47F8F',
                },
                ivory: {
                    50: '#FDFCFA',
                    100: '#FAF6F0',
                    200: '#F2EAE0',
                    300: '#E6D9C8',
                },
                champagne: {
                    400: '#E6C27A',
                    500: '#D4AF63',
                    600: '#B58E43',
                    700: '#8A6A2E',
                }
            },
            fontFamily: {
                serif: ['"Playfair Display"', 'Georgia', 'serif'],
                sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
            }
        }
    }
};
