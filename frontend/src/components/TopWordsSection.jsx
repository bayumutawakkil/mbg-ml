import { useState } from 'react'
import { fmtNumber } from '../api'
import { Hash } from 'lucide-react'

const SENTIMENTS = ['Negatif', 'Positif', 'Netral']

const THEME_ACCENTS = {
  Positif: { dot: 'bg-emerald-500', bar: 'bg-emerald-500' },
  Netral: { dot: 'bg-slate-400', bar: 'bg-slate-500' },
  Negatif: { dot: 'bg-rose-500', bar: 'bg-rose-500' },
}

export default function TopWordsSection({ topWords = {} }) {
  const [active, setActive] = useState('Negatif')
  const list = topWords[active] || []
  const maxCount = list.length ? list[0].count : 1
  const minCount = list.length ? list[list.length - 1].count : 0
  const cloudList = [...list].sort((a, b) => a.word.localeCompare(b.word))
  const currentTheme = THEME_ACCENTS[active]

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
      <div className="flex flex-col gap-2 border-b border-slate-100 bg-white px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Hash className="h-4 w-4 text-indigo-500" />
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
            Kata Kunci Dominan
          </h2>
        </div>

        <div className="inline-flex self-start rounded-lg border border-slate-200/80 bg-slate-100 p-0.5">
          {SENTIMENTS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setActive(s)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-all duration-150 ${
                active === s
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${THEME_ACCENTS[s].dot}`} />
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-slate-100 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Word Cloud View */}
        <div className="p-4 sm:p-5 lg:col-span-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-center gap-2 py-4">
            {cloudList.length === 0 ? (
              <span className="text-xs text-slate-400">Tidak ada kata kunci.</span>
            ) : (
              cloudList.map((item) => {
                const range = maxCount - minCount || 1
                const normalized = (item.count - minCount) / range
                const fontSize = 11 + Math.round(normalized * 13) // 11px to 24px
                const opacity = 0.5 + normalized * 0.5
                return (
                  <span
                    key={item.word}
                    style={{ fontSize: `${fontSize}px`, opacity }}
                    className="font-medium tracking-tight text-slate-800 transition hover:scale-110 cursor-default select-none"
                    title={`${item.word}: ${item.count} kemunculan`}
                  >
                    {item.word}
                  </span>
                )
              })
            )}
          </div>
          <div className="text-center text-[10px] text-slate-400 border-t border-slate-100 pt-2">
            Ukuran teks sebanding frekuensi kemunculan
          </div>
        </div>

        {/* Top Frequency Bar List */}
        <div className="p-4 sm:p-5 lg:col-span-7">
          <div className="space-y-2">
            {list.slice(0, 8).map((item, idx) => {
              const pct = Math.round((item.count / maxCount) * 100)
              return (
                <div key={item.word} className="flex items-center gap-3 text-xs">
                  <span className="w-4 font-mono text-[11px] text-slate-400 text-right">{idx + 1}</span>
                  <span className="w-24 truncate font-medium text-slate-700">{item.word}</span>
                  <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${currentTheme.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-12 text-right font-mono text-[11px] font-semibold text-slate-600">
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
