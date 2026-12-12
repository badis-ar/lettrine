/**
 * Génère les icônes PNG de l'app à partir de public/favicon.svg.
 * Utilisation : npm run icons (à relancer seulement si l'icône change).
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const svg = readFileSync(join(root, 'public', 'favicon.svg'))

const icons = [
  { file: 'pwa-192x192.png', size: 192 },
  { file: 'pwa-512x512.png', size: 512 },
  // Le dessin tient dans la zone sûre : il sert aussi d'icône « maskable ».
  { file: 'maskable-icon-512x512.png', size: 512 },
  // Icône de l'écran d'accueil de l'iPhone.
  { file: 'apple-touch-icon-180x180.png', size: 180 },
]

for (const { file, size } of icons) {
  await sharp(svg, { density: 300 }).resize(size, size).png().toFile(join(root, 'public', file))
  console.log(`public/${file}`)
}
