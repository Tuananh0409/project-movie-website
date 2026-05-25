/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
  	extend: {
  		fontFamily: {
  			mulish: [
  				'Mulish',
  				'sans-serif'
  			],
  			oswald: [
  				'Oswald',
  				'sans-serif'
  			]
  		},
  		keyframes: {
  			slideUpFade: {
  				'0%': {
  					opacity: 0,
  					transform: 'translateY(20px)'
  				},
  				'100%': {
  					opacity: 1,
  					transform: 'translateY(0)'
  				}
  			}
  		},
  		animation: {
  			slideUpFade: 'slideUpFade 0.6s ease forwards'
  		},
  		colors: {
  			primary: {
  				'50': '#f0f9f0',
  				'100': '#dcf2dc',
  				'200': '#bae5ba',
  				'300': '#8dd48d',
  				'400': '#5cb85c',
  				'500': '#4caf50',
  				'600': '#3d8b40',
  				'700': '#2e7d32',
  				'800': '#1b5e20',
  				'900': '#0d4f0d',
  				dark: '#a5d6a5',
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				'50': '#e8f5e8',
  				'100': '#c8e6c8',
  				'200': '#a5d6a5',
  				'300': '#81c784',
  				'400': '#66bb6a',
  				'500': '#4caf50',
  				'600': '#43a047',
  				'700': '#388e3c',
  				'800': '#2e7d32',
  				'900': '#1b5e20',
  				dark: '#c8e6c8',
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			success: {
  				DEFAULT: '#4caf50',
  				light: '#81c784',
  				dark: '#2e7d32',
  				darkText: '#e2e8f0'
  			},
  			accent: {
  				light: '#8bc34a',
  				DEFAULT: 'hsl(var(--accent))',
  				dark: '#689f38',
  				darkText: '#e2e8f0',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
};
