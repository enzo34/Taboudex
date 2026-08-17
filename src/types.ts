export type MaterialId =
  | 'bois'
  | 'metal'
  | 'plastique'
  | 'rembourre'
  | 'rotin'
  | 'pierre'
  | 'verre'
  | 'mixte'
  | 'autre'

export type SizeId = 'bas' | 'standard' | 'bar' | 'haut'

export interface Material {
  id: MaterialId
  label: string
  emoji: string
  color: string
}

export interface SizeClass {
  id: SizeId
  label: string
  /** Hauteur d'assise, en centimetres : [min, max[ */
  range: [number, number]
  hint: string
}

export interface GeoPoint {
  lat: number
  lon: number
  /** Precision du releve GPS, en metres. */
  accuracy?: number
}

export interface Stool {
  id: string
  /** Nom libre donne au tabouret, ex. "Tabouret du bar de la gare". */
  title: string
  material: MaterialId
  /** Hauteur d'assise en cm. null si non mesuree. */
  heightCm: number | null
  /** Classe de taille : deduite de heightCm si renseignee, sinon choisie a la main. */
  size: SizeId
  place: GeoPoint | null
  /** Adresse lisible, saisie ou resolue via le geocodage inverse. */
  address: string
  notes: string
  /** Photo compressee (JPEG) stockee en base dans IndexedDB. */
  photo: Blob | null
  createdAt: number
  updatedAt: number
}

/** Champs du formulaire, avant persistance. */
export type StoolDraft = Omit<Stool, 'id' | 'createdAt' | 'updatedAt'>

export const MATERIALS: Material[] = [
  { id: 'bois', label: 'Bois', emoji: '🪵', color: '#b07b42' },
  { id: 'metal', label: 'Métal', emoji: '🔩', color: '#8d97a8' },
  { id: 'plastique', label: 'Plastique', emoji: '🧴', color: '#4fa3d1' },
  { id: 'rembourre', label: 'Rembourré / tissu', emoji: '🛋️', color: '#c2568a' },
  { id: 'rotin', label: 'Rotin / osier', emoji: '🧺', color: '#c9a227' },
  { id: 'pierre', label: 'Pierre / béton', emoji: '🪨', color: '#7d8471' },
  { id: 'verre', label: 'Verre', emoji: '🫧', color: '#5fc9c0' },
  { id: 'mixte', label: 'Mixte', emoji: '🧩', color: '#9b7bd4' },
  { id: 'autre', label: 'Autre', emoji: '❓', color: '#8a8a8a' },
]

export const SIZES: SizeClass[] = [
  { id: 'bas', label: 'Bas / repose-pied', range: [0, 45], hint: 'moins de 45 cm' },
  { id: 'standard', label: 'Standard', range: [45, 60], hint: '45 à 60 cm' },
  { id: 'bar', label: 'De bar', range: [60, 76], hint: '60 à 76 cm' },
  { id: 'haut', label: 'Haut / atelier', range: [76, Infinity], hint: '76 cm et plus' },
]

export function materialOf(id: MaterialId): Material {
  return MATERIALS.find((m) => m.id === id) ?? MATERIALS[MATERIALS.length - 1]
}

export function sizeOf(id: SizeId): SizeClass {
  return SIZES.find((s) => s.id === id) ?? SIZES[1]
}

/** Deduit la classe de taille a partir d'une hauteur d'assise en cm. */
export function sizeFromHeight(heightCm: number): SizeId {
  const found = SIZES.find((s) => heightCm >= s.range[0] && heightCm < s.range[1])
  return (found ?? SIZES[SIZES.length - 1]).id
}
