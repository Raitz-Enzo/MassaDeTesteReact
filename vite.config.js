import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// No GitHub Pages o site fica em /MassaDeTesteReact/; em desenvolvimento, na raiz.
// Para publicar em outro caminho: BASE=/outro/ npm run build
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  base: command === 'build' || isPreview ? (process.env.BASE ?? '/MassaDeTesteReact/') : '/',
}))
