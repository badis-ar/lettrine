/**
 * Génère les listes de mots du jeu à partir de Lexique 4.15
 * (http://www.lexique.org, licence CC BY-SA 4.0).
 *
 * Utilisation : npm run words
 *
 * - Télécharge l'archive de Lexique dans .cache/ (une seule fois).
 * - Écrit src/words/<longueur>.json pour chaque longueur de 4 à 10 :
 *     { "solutions": [...], "accepted": [...] }
 *
 * Solutions : formes de base (nom singulier, adjectif masculin singulier,
 * verbe à l'infinitif, adverbe), connues d'au moins PREVALENCE_MIN % des
 * personnes interrogées et de fréquence au moins FREQ_MIN par million de mots
 * (ou, pour les adverbes sans mesure de prévalence, de fréquence au moins
 * ADVERB_FREQ_MIN). Les mots de scripts/exclusions.txt sont retirés.
 * Essais acceptés : toutes les formes de Lexique (pluriels, conjugaisons…).
 * Dans les deux cas : sans accents, uniquement les lettres A à Z.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { unzipSync } from 'fflate'
import { isPlainWord, normalizeWord } from '../src/game/normalize.ts'

const LEXIQUE_URL = 'https://www.lexique.org/databases/Lexique/Lexique415.zip'
const LEXIQUE_FILE = 'Lexique 415/Lexique4.15.txt'

const MIN_LENGTH = 4
const MAX_LENGTH = 10
const SOLUTION_CATEGORIES = new Set(['NOM', 'ADJ', 'VER', 'ADV'])
const PREVALENCE_MIN = 90
const FREQ_MIN = 1
const ADVERB_FREQ_MIN = 20

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const cacheZip = join(root, '.cache', 'Lexique415.zip')
const outDir = join(root, 'src', 'words')

async function loadLexique(): Promise<string> {
  if (!existsSync(cacheZip)) {
    console.log(`Téléchargement de ${LEXIQUE_URL}…`)
    const res = await fetch(LEXIQUE_URL)
    if (!res.ok) throw new Error(`Téléchargement impossible : HTTP ${res.status}`)
    mkdirSync(dirname(cacheZip), { recursive: true })
    writeFileSync(cacheZip, new Uint8Array(await res.arrayBuffer()))
  }
  const files = unzipSync(readFileSync(cacheZip), { filter: (f) => f.name === LEXIQUE_FILE })
  const data = files[LEXIQUE_FILE]
  if (!data) throw new Error(`${LEXIQUE_FILE} introuvable dans l'archive`)
  return new TextDecoder('utf-8').decode(data)
}

/** Mots retirés des solutions (ils restent acceptés comme essais). */
function loadExclusions(): Set<string> {
  const text = readFileSync(join(root, 'scripts', 'exclusions.txt'), 'utf8')
  return new Set(
    text
      .split(/\r?\n/)
      .map((l) => l.replace(/#.*/, '').trim())
      .filter(Boolean)
      .map(normalizeWord),
  )
}

async function main() {
  const lines = (await loadLexique()).split(/\r?\n/)
  const header = lines[0].split('\t')
  const col = (name: string) => {
    const i = header.indexOf(name)
    if (i < 0) throw new Error(`Colonne ${name} absente`)
    return i
  }
  const C = {
    word: col('1_Mot'),
    cgram: col('5_Cgram'),
    freq: col('10_FreqMot'),
    isLem: col('14_IsLem'),
    preval: col('33_Preval'),
  }

  const exclusions = loadExclusions()
  const accepted = new Map<number, Set<string>>()
  const solutions = new Map<number, Set<string>>()
  for (let L = MIN_LENGTH; L <= MAX_LENGTH; L++) {
    accepted.set(L, new Set())
    solutions.set(L, new Set())
  }

  for (const line of lines.slice(1)) {
    if (!line) continue
    const f = line.split('\t')
    const word = normalizeWord(f[C.word])
    if (!isPlainWord(word) || word.length < MIN_LENGTH || word.length > MAX_LENGTH) continue
    accepted.get(word.length)!.add(word)

    const freq = Number(f[C.freq])
    const known =
      f[C.preval] !== ''
        ? Number(f[C.preval]) >= PREVALENCE_MIN && freq >= FREQ_MIN
        : // Les adverbes (TOUJOURS, JAMAIS…) n'ont souvent pas de prévalence :
          // on les garde s'ils sont très fréquents.
          f[C.cgram] === 'ADV' && freq >= ADVERB_FREQ_MIN
    const isSolution =
      f[C.isLem] === '1' && SOLUTION_CATEGORIES.has(f[C.cgram]) && known && !exclusions.has(word)
    if (isSolution) solutions.get(word.length)!.add(word)
  }

  mkdirSync(outDir, { recursive: true })
  console.log('Longueur  Solutions  Essais acceptés')
  for (let L = MIN_LENGTH; L <= MAX_LENGTH; L++) {
    const sol = [...solutions.get(L)!].sort()
    const acc = [...accepted.get(L)!].sort()
    writeFileSync(join(outDir, `${L}.json`), JSON.stringify({ solutions: sol, accepted: acc }) + '\n')
    console.log(`${String(L).padStart(8)}  ${String(sol.length).padStart(9)}  ${String(acc.length).padStart(15)}`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
