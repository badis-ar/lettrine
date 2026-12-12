/** Listes de mots d'une longueur donnée, prêtes à l'emploi. */
export interface WordList {
  length: number
  /** Mots pouvant être tirés comme solution. */
  solutions: string[]
  /** Mots acceptés comme essais (contient aussi les solutions). */
  accepted: Set<string>
}

interface WordFile {
  solutions: string[]
  accepted: string[]
}

// Chaque fichier src/words/<longueur>.json devient un petit morceau séparé,
// chargé seulement quand on joue avec cette longueur.
const files = import.meta.glob<WordFile>('../words/*.json', { import: 'default' })

const cache = new Map<number, Promise<WordList>>()

/** Charge (une seule fois) les listes de mots pour une longueur. */
export function loadWords(length: number): Promise<WordList> {
  let pending = cache.get(length)
  if (!pending) {
    const loader = files[`../words/${length}.json`]
    if (!loader) return Promise.reject(new Error(`Aucune liste de ${length} lettres`))
    pending = loader().then((data) => ({
      length,
      solutions: data.solutions,
      accepted: new Set([...data.accepted, ...data.solutions]),
    }))
    // En cas d'échec (hors ligne, par exemple), on pourra réessayer.
    pending.catch(() => cache.delete(length))
    cache.set(length, pending)
  }
  return pending
}
