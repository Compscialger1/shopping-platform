/**
 * Generic studio photos matched by keywords in the product name. The API has no
 * image field, so these are presentation only; unmatched names get a neutral tile.
 */

const files = import.meta.glob<string>('../../assets/products/*.webp', { eager: true, import: 'default' })
const IMAGES: Record<string, string> = {}
for (const [path, url] of Object.entries(files)) {
  IMAGES[path.split('/').pop()!.replace(/\.webp$/, '')] = url
}

const RULES: [RegExp, string][] = [
  [/head(phone|set)/i, 'headphones'],
  [/ear ?buds?|\bbuds\b|airpods/i, 'earbuds'],
  [/laptop|notebook|macbook|ultrabook/i, 'laptop'],
  [/smart ?watch|\bwatch\b/i, 'smartwatch'],
  [/tablet|ipad/i, 'tablet'],
  [/phone/i, 'smartphone'],
  [/keyboard/i, 'keyboard'],
  [/mouse/i, 'mouse'],
  [/monitor|display/i, 'monitor'],
  [/speaker|soundbar/i, 'speaker'],
  [/camera/i, 'camera'],
  [/backpack|\bbag\b/i, 'backpack'],
]

export function productImageFor(name: string): string | undefined {
  const match = RULES.find(([pattern]) => pattern.test(name))
  return match ? IMAGES[match[1]] : undefined
}
