import glyphs from '../data/strokeGlyphs.json'

/**
 * Escrita à mão. As letras são o traço central das fontes manuscritas Caveat e Mynerve. Cada letra é uma sequência de riscos, na ordem em que
 * a mão faria, então a conta pode ser escrita de verdade, e não só revelada.
 *
 * Sintaxe: x^{2}, x_{i}, \frac{a}{b}, \sqrt{x}, \mat{a,b;c,d} e letras gregas diretas.
 */
export type Stroke = number[]
interface Box { w: number; top: number; bottom: number; strokes: Stroke[] }

const GLYPHS = glyphs as unknown as Record<string, [number, number[][]]>
const AXIS = 14
const empty = (w = 0): Box => ({ w, top: 1, bottom: 22, strokes: [] })
const move = (strokes: Stroke[], dx: number, dy: number, k = 1) => strokes.map((s) => s.map((n, i) => n * k + (i % 2 ? dy : dx)))

function join(a: Box, b: Box): Box {
  return { w: a.w + b.w, top: Math.min(a.top, b.top), bottom: Math.max(a.bottom, b.bottom), strokes: [...a.strokes, ...move(b.strokes, a.w, 0)] }
}
const scaled = (b: Box, k: number, dy: number): Box => ({ w: b.w * k, top: b.top * k + dy, bottom: b.bottom * k + dy, strokes: move(b.strokes, 0, dy, k) })

let seed = 7
const wobble = (n: number) => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647 - 0.5) * 2 * n }

function glyph(ch: string): Box {
  if (ch === ' ') return empty(9)
  const g = GLYPHS[ch]
  if (!g) return empty(8)
  // A mesma letra nunca sai igual: muda a altura, o tamanho, a inclinação e a firmeza do risco.
  const dy = wobble(1.1), k = 1 + wobble(0.07), lean = wobble(0.09), phase = wobble(3), shake = 0.25 + Math.abs(wobble(0.25))
  return {
    w: g[0] * k + wobble(0.5), top: 1, bottom: 22,
    strokes: g[1].map((s) => s.map((n, i) => (i % 2
      ? 22 + (n - 22) * k + dy + Math.sin(s[i - 1] * 0.45 + phase) * shake
      : n * k + (22 - s[i + 1]) * lean + Math.sin(s[i + 1] * 0.5 + phase) * shake))),
  }
}

function parse(src: string, at = 0, close = ''): [Box, number] {
  let out = empty(), i = at
  const group = (): Box => {
    if (src[i] !== '{') return glyph(src[i++])
    const [box, end] = parse(src, i + 1, '}')
    i = end + 1
    return box
  }
  while (i < src.length && src[i] !== close) {
    const ch = src[i]
    if (ch === '^' || ch === '_') {
      i++
      const first = scaled(group(), 0.62, ch === '^' ? -5 : 14)
      const other = src[i]
      if ((other === '^' || other === '_') && other !== ch) {
        i++
        const second = scaled(group(), 0.62, other === '^' ? -5 : 14)
        out = join(out, { ...first, w: Math.max(first.w, second.w), top: Math.min(first.top, second.top), bottom: Math.max(first.bottom, second.bottom), strokes: [...first.strokes, ...second.strokes] })
      } else out = join(out, first)
    } else if (src.startsWith('\\frac', i)) {
      i += 5
      const a = scaled(group(), 0.86, 0), b = scaled(group(), 0.86, 0)
      const w = Math.max(a.w, b.w) + 8
      const up = AXIS - 4 - a.bottom, down = AXIS + 4 - b.top
      out = join(out, {
        w: w + 6, top: a.top + up, bottom: b.bottom + down,
        strokes: [...move(a.strokes, 3 + (w - a.w) / 2, up), [2, AXIS + wobble(1), w + 3, AXIS + wobble(1)], ...move(b.strokes, 3 + (w - b.w) / 2, down)],
      })
    } else if (src.startsWith('\\sqrt', i)) {
      i += 5
      const a = group()
      const t = a.top - 4
      out = join(out, { w: a.w + 16, top: t, bottom: a.bottom, strokes: [[0, 14, 3, 12, 7, a.bottom, 12, t, a.w + 14, t + wobble(0.8)], ...move(a.strokes, 12, 0)] })
    } else if (src.startsWith('\\mat{', i)) {
      const end = src.indexOf('}', i)
      const rows = src.slice(i + 5, end).split(';').map((r) => r.split(',').map((c) => parse(c)[0]))
      i = end + 1
      const cw = Math.max(...rows.flat().map((c) => c.w)) + 12, rh = 28
      const h = rows.length * rh, top = AXIS - h / 2, w = rows[0].length * cw
      const strokes: Stroke[] = [[8, top, 3, top, 3, top + h, 8, top + h]]
      rows.forEach((r, y) => r.forEach((c, x) => strokes.push(...move(c.strokes, 8 + x * cw + (cw - c.w) / 2, top + y * rh + 3))))
      strokes.push([w + 8, top, w + 13, top, w + 13, top + h, w + 8, top + h])
      out = join(out, { w: w + 20, top, bottom: top + h, strokes })
    } else {
      out = join(out, glyph(ch))
      i++
    }
  }
  return [out, i]
}

/** Várias linhas, uma embaixo da outra, com a origem no canto superior esquerdo. */
export function writeLines(lines: string[], gap = 15): { w: number; h: number; strokes: Stroke[] } {
  let y = 4, w = 0
  const strokes: Stroke[] = []
  for (const line of lines) {
    const [box] = parse(line.normalize('NFC'))
    strokes.push(...move(box.strokes, 4 + wobble(3) + 3, y - box.top))
    y += box.bottom - box.top + gap
    w = Math.max(w, box.w)
  }
  return { w: w + 18, h: y - gap + 12, strokes }
}

/**
 * As contas de cada trecho da história. `#` vira a vírgula ou o ponto decimal do idioma.
 * A ordem das listas é a das cenas em scenes.ts.
 */
export const CALCULATIONS: string[][][] = [
  // Astronomia: da força à terceira lei de Kepler
  [
    ['\\frac{m v^2}{r} = \\frac{G M m}{r^2}', 'v = \\frac{2πr}{T}', 'T^2 = \\frac{4π^2}{GM} r^3'],
    ['\\frac{1}{2} m v^2 = \\frac{G M m}{R}', 'v = \\sqrt{\\frac{2GM}{R}}', 'v ≈ 11#2 km/s'],
    ['r = \\frac{a(1 - e^2)}{1 + e cos θ}'],
    ['g = \\frac{GM}{R^2}', 'g ≈ 9#8 m/s^2'],
    ['E = \\frac{1}{2} m v^2 - \\frac{GMm}{r}', 'E = -\\frac{GMm}{2a}'],
    ['\\frac{dA}{dt} = \\frac{L}{2m}'],
    ['c = λf'],
  ],
  // Computação: recorrência, binário, lógica e informação
  [
    ['T(n) = 2T(n/2) + n', '= 4T(n/4) + 2n', '= 2^kT(n/2^k) + kn', '= O(n log n)'],
    ['101010_2', '= 32 + 8 + 2', '= 42'],
    ['¬(A ∧ B) = ¬A ∨ ¬B'],
    ['Σ_{i=0}^{n} 2^i = 2^{n+1} - 1'],
    ['0xFF = 15 · 16 + 15', '= 255'],
    ['H = -Σ p_i log_2 p_i'],
    ['P = NP ?'],
  ],
  // Geometria Diferencial: a curvatura do toro desenhado ao lado
  [
    ['E = (R + r cos v)^2', 'F = 0,  G = r^2', '\\sqrt{EG - F^2} = r(R + r cos v)'],
    ['K = \\frac{LN - M^2}{EG - F^2}', 'K = \\frac{cos v}{r(R + r cos v)}'],
    ['∫ K dA = 2πχ', 'χ = V - E + F = 0', '∫ K dA = 0'],
    ['Γ_{ij}^{k} = \\frac{1}{2} g^{kl}(∂_ig_{jl} + ∂_jg_{il} - ∂_lg_{ij})'],
    ['ds^2 = g_{ij} dx^i dx^j'],
    ['\\frac{d^2x^k}{dt^2} + Γ_{ij}^{k} \\frac{dx^i}{dt} \\frac{dx^j}{dt} = 0'],
    ['G_{μν} + Λg_{μν} = \\frac{8πG}{c^4} T_{μν}'],
    ['r_s = \\frac{2GM}{c^2}'],
    ['K = k_1 k_2'],
  ],
  // Computação Quântica: portas, emaranhamento e medida
  [
    ['H = \\frac{1}{\\sqrt{2}} \\mat{1,1;1,-1}', 'H|0⟩ = \\frac{1}{\\sqrt{2}} (|0⟩ + |1⟩)', 'HH|0⟩ = |0⟩'],
    ['CNOT (H|0⟩)|0⟩', '= \\frac{1}{\\sqrt{2}} (|00⟩ + |11⟩)'],
    ['P(0) = |⟨0|ψ⟩|^2', '= cos^2\\frac{θ}{2}'],
    ['iħ \\frac{∂}{∂t} |ψ⟩ = H|ψ⟩'],
    ['[x, p] = iħ', 'Δx Δp ≥ \\frac{ħ}{2}'],
    ['XY = iZ', 'XYZ = iI'],
    ['X = \\mat{0,1;1,0}', 'X|0⟩ = |1⟩'],
  ],
  // Rota: a distância de Campinas ao centro dos Estados Unidos
  [
    ['cos d = sin φ_1 sin φ_2', '+ cos φ_1 cos φ_2 cos Δλ', 'd ≈ 1#38 rad'],
    ['D = R d', '= 6371 · 1#38', '≈ 8800 km'],
    ['φ_1 = -22#9,  φ_2 = 39#8'],
    ['Δλ = 98#6 - 47#1', '= 51#5'],
    ['K = \\frac{1}{R^2}'],
  ],
  // Caderno: um pouco de cada
  [
    ['ds^2 = g_{ij} dx^i dx^j'],
    ['|ψ⟩ = α|0⟩ + β|1⟩'],
    ['T(n) = O(n log n)'],
    ['∫ K dA = 2πχ'],
    ['∫_{0}^{1} x^2 dx = \\frac{1}{3}'],
  ],
  // Encerramento
  [['e^{iπ} + 1 = 0'], ['Q.E.D. ∎'], ['Δx → 0']],
]
