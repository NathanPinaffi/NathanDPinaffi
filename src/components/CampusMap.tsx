import { story, universities, type University } from '../data/portfolioContent'
import map from '../data/usMap.json'
import { useLanguage } from '../lib/language'

const W = 800, H = 500
/** Campi vizinhos: o número se afasta e uma linha leva ao ponto exato. Coordenadas do mapa ampliado. */
const APART: Record<string, [number, number]> = { Harvard: [560, 44], MIT: [668, 104], Brown: [640, 226] }

interface Props { value: University | null; onChange: (u: University | null) => void }

function Panel({ id, label, value, onChange }: Props & { id: 'country' | 'northeast'; label: string }) {
  const pins = universities.map((u, i) => ({ u, n: i + 1, pin: map.pins[i] })).filter((x) => x.pin.map === id)
    .map((x) => ({ ...x, at: x.pin.xy, tag: APART[x.u.name] ?? x.pin.xy }))
  return (
    <div className="relative overflow-hidden rounded-xl bg-black/35">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" aria-hidden="true">
        <path d={map[id].land} fill="rgb(0 229 255 / 0.1)" stroke="#00e5ff" strokeWidth={2} strokeLinejoin="round" />
        <path d={map[id].borders} fill="none" stroke="rgb(0 229 255 / 0.35)" strokeWidth={1.2} />
        {id === 'country' && <rect x={map.zoom[0]} y={map.zoom[1]} width={map.zoom[2]} height={map.zoom[3]} fill="rgb(58 189 73 / 0.16)" stroke="#afffb6" strokeWidth={3} strokeDasharray="8 6" />}
        {pins.map(({ u, at, tag }) => (
          <g key={u.name}>
            <line x1={at[0]} y1={at[1]} x2={tag[0]} y2={tag[1]} stroke="#e9ede8" strokeWidth={2} />
            <rect x={at[0] - 5} y={at[1] - 5} width={10} height={10} fill="#e9ede8" />
          </g>
        ))}
      </svg>
      {pins.map(({ u, n, tag }) => {
        const on = value?.name === u.name
        return (
          <button
            key={u.name} type="button" aria-pressed={on} aria-label={`${n}. ${u.name}, ${u.place}`} title={u.name} onClick={() => onChange(on ? null : u)}
            className={`absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center font-pixel text-2xl leading-none transition-colors sm:h-9 sm:w-9 ${on ? 'z-10 bg-chalk text-obsidian outline-3 outline-pixel' : 'bg-pixel text-obsidian hover:bg-[#afffb6]'}`}
            style={{ left: `${(tag[0] / W) * 100}%`, top: `${(tag[1] / H) * 100}%` }}
          >{n}</button>
        )
      })}
      <span className={`absolute bottom-2.5 text-sm text-chalk ${id === 'northeast' ? 'right-3.5' : 'left-3.5'}`}>{label}</span>
    </div>
  )
}

/** Os oito campi no mapa: o país inteiro e o Nordeste ampliado, onde seis deles ficam próximos. */
export function CampusMap(props: Props) {
  const { t } = useLanguage()
  return (
    <div data-tilt className="glass flex w-full min-w-0 flex-col gap-3 p-3 sm:p-4">
      <Panel id="country" label={t(story.horizon.mapCountry)} {...props} />
      <Panel id="northeast" label={t(story.horizon.mapNortheast)} {...props} />
    </div>
  )
}
