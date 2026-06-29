/** @type {import('tailwindcss').Config} */
// Configuración de Tailwind CSS para TrendByte — Diseño oscuro premium tipo SaaS de IA
export default {
  // Habilitar modo oscuro mediante clase 'dark'
  darkMode: 'class',
  // Rutas a los archivos que usan clases de Tailwind (tree-shaking en producción)
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      // ─── Paleta de colores personalizada TrendByte ───────────────────────────
      colors: {
        // Fondos
        'tb-bg':       '#0a0a0f',
        'tb-surface':  '#12121a',
        'tb-surface2': '#1a1a2e',
        'tb-surface3': '#16213e',
        // Bordes
        'tb-border':   'rgba(255,255,255,0.08)',
        'tb-border2':  'rgba(255,255,255,0.14)',
        // Acents
        'tb-cyan':     '#06b6d4',
        'tb-cyan-dim': '#0e7490',
        'tb-purple':   '#8b5cf6',
        'tb-purple-dim':'#6d28d9',
        'tb-pink':     '#ec4899',
        // Texto
        'tb-text':     '#f1f5f9',
        'tb-muted':    '#94a3b8',
        'tb-faint':    '#475569',
        // Estado
        'tb-success':  '#10b981',
        'tb-warning':  '#f59e0b',
        'tb-danger':   '#ef4444',
      },
      // ─── Tipografía ──────────────────────────────────────────────────────────
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      // ─── Animaciones personalizadas ──────────────────────────────────────────
      animation: {
        'fade-in':       'fadeIn 0.4s ease-out',
        'slide-up':      'slideUp 0.4s ease-out',
        'slide-in-right':'slideInRight 0.35s ease-out',
        'pulse-soft':    'pulseSoft 2s ease-in-out infinite',
        'bounce-dots':   'bounceDots 1.2s ease-in-out infinite',
        'glow-cyan':     'glowCyan 2s ease-in-out infinite alternate',
        'float':         'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%':   { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.5' },
        },
        bounceDots: {
          '0%, 60%, 100%': { transform: 'translateY(0)' },
          '30%':           { transform: 'translateY(-6px)' },
        },
        glowCyan: {
          '0%':   { boxShadow: '0 0 8px rgba(6,182,212,0.4)' },
          '100%': { boxShadow: '0 0 24px rgba(6,182,212,0.8)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
      },
      // ─── Sombras personalizadas ──────────────────────────────────────────────
      boxShadow: {
        'card':      '0 4px 24px rgba(0,0,0,0.4)',
        'card-hover':'0 8px 40px rgba(0,0,0,0.6)',
        'cyan':      '0 0 20px rgba(6,182,212,0.3)',
        'purple':    '0 0 20px rgba(139,92,246,0.3)',
        'glow-sm':   '0 0 12px rgba(6,182,212,0.5)',
        'inner-glow':'inset 0 1px 0 rgba(255,255,255,0.1)',
      },
      // ─── Border radius extendido ─────────────────────────────────────────────
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      // ─── Backdrop blur extendido ─────────────────────────────────────────────
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
