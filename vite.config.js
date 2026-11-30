// Configuración de Vite, la herramienta que "traduce" el código React
// a HTML + JavaScript normal que entiende cualquier navegador.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // base './' hace que la web funcione aunque la subas a una subcarpeta
  // (por ejemplo, GitHub Pages: usuario.github.io/mi-primera-react/)
  base: './',
})
