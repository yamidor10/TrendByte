import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
// Configuración principal de Vite para el proyecto TrendByte
export default defineConfig({
  plugins: [react()],
  // Resolución de alias para importaciones más limpias
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  // Configuración del servidor de desarrollo
  server: {
    port: 5173,
    open: true,
  },
  // Configuración del build de producción
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        // Separación de chunks para mejor rendimiento en carga
        manualChunks: {
          vendor: ['react', 'react-dom'],
          supabase: ['@supabase/supabase-js'],
          icons: ['lucide-react'],
        },
      },
    },
  },
})
