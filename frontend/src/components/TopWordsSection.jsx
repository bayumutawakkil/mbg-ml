import { useState } from 'react'
import { fmtNumber } from '../api'
import { Hash } from 'lucide-react'

const SENTIMENTS = ['Negatif', 'Positif', 'Netral']

const THEME_ACCENTS = {
  Positif: { dot: 'bg-[#2B8A78]', bar: 'bg-[#2B8A78]' },
  Netral: { dot: 'bg-[#60C1E5]', bar: 'bg-[#60C1E5]' },
  Negatif: { dot: 'bg-[#C85A68]', bar: 'bg-[#C85A68]' },
}

export default function TopWordsSection({ topWords = {} }) {
  const [active, setActive] = useState('Negatif')
  const list = topWords[active] || []
  const maxCount = list.length ? list[0].count : 1
  const minCount = list.length ? list[list.length - 1].count : 0
  const cloudList = [...list].sort((a, b) => a.word.localeCompare(b.word))
  const currentTheme = THEME_ACCENTS[active]

  return (
    <section className="overflow-hidden rounded-xl border border-[#D4E8F2] bg-white">
      <div className="flex flex-col gap-2 border-b border-[#E6F2F8] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Hash className="h-4 w-4 text-[#005A9C]" />
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#1B365D]">
            Kata Kunci Dominan
          </h2>
        </div>

        <div className="inline-flex self-start rounded-lg border border-[#D4E8F2] bg-[#EEF7FB] p-0.5">
          {SENTIMENTS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setActive(s)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                active === s
                  ? 'bg-white text-[#1B365D]'
                  : 'text-[#5C7D9B] hover:text-[#1B365D]'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${THEME_ACCENTS[s].dot}`} />
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-[#E6F2F8] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="flex items-center justify-center p-5 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-center gap-2.5 py-2">
            {cloudList.length === 0 ? (
              <span className="text-xs text-[#6B859E]">Tidak ada kata kunci.</span>
            ) : (
              cloudList.map((item) => {
                const range = maxCount - minCount || 1
                const normalized = (item.count - minCount) / range
                const fontSize = 11 + Math.round(normalized * 12)
                const opacity = 0.55 + normalized * 0.45
                return (
                  <span
                    key={item.word}
                    style={{ fontSize: `${fontSize}px`, opacity }}
                    className="cursor-default select-none font-medium tracking-tight text-[#1B365D]"
                    title={`${item.word}: ${item.count}`}
                  >
                    {item.word}
                  </span>
                )
              })
            )}
          </div>
        </div>

        <div className="p-5 lg:col-span-7">
          <div className="space-y-2">
            {list.slice(0, 8).map((item, idx) => {
              const pct = Math.round((item.count / maxCount) * 100)
              return (
                <div key={item.word} className="flex items-center gap-3 text-xs">
                  <span className="w-4 text-right font-mono text-[11px] text-[#6B859E]">{idx + 1}</span>
                  <span className="w-24 truncate font-medium text-[#1B365D]">{item.word}</span>
                  <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-[#EAF4FA]">
                    <div
                      className={`h-full rounded-full ${currentTheme.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-12 text-right font-mono text-[11px] font-semibold text-[#4B6B8A] tabular-nums">
                    {fmtNumber(item.count)}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
