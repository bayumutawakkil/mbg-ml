import { fmtNumber, fmtPct } from '../api'
import { Flame, PieChart } from 'lucide-react'

export default function SentimentDonutCard({ summary }) {
  const counts = summary?.counts || { Positif: 0, Netral: 0, Negatif: 0 }
  const pcts = summary?.percentages || { Positif: 0, Netral: 0, Negatif: 0 }
  const likesBySent = summary?.likes_by_sentiment || {
    Positif: 6.9,
    Netral: 0.9,
    Negatif: 17.7,
  }

  // SVG Donut calculation (Circumference = 2 * PI * 38 = 238.76)
  const c = 238.76
  const pPos = (pcts.Positif / 100) * c
  const pNet = (pcts.Netral / 100) * c
  const pNeg = (pcts.Negatif / 100) * c

  return (
    <div className="rounded-xl bg-white p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 sm:pb-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <PieChart className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-slate-400" />
            <h3 className="text-[11px] sm:text-xs font-bold text-slate-900 uppercase tracking-wide">
              Komposisi Sentimen
            </h3>
          </div>
          <div className="flex items-center gap-1 text-[9px] sm:text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/60">
            <Flame className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-amber-500" />
            <span>2,6x Viral</span>
          </div>
        </div>

        {/* Circular Donut Visual */}
        <div className="relative my-2 sm:my-3 flex items-center justify-center">
          <svg className="h-28 w-28 sm:h-32 sm:w-32 transform -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="38" fill="transparent" stroke="#F1F5F9" strokeWidth="10" />
            <circle
              cx="50" cy="50" r="38" fill="transparent"
              stroke="#10B981" strokeWidth="10"
              strokeDasharray={`${pPos} ${c - pPos}`} strokeDashoffset="0"
            />
            <circle
              cx="50" cy="50" r="38" fill="transparent"
              stroke="#94A3B8" strokeWidth="10"
              strokeDasharray={`${pNet} ${c - pNet}`} strokeDashoffset={`-${pPos}`}
            />
            <circle
              cx="50" cy="50" r="38" fill="transparent"
              stroke="#F43F5E" strokeWidth="10"
              strokeDasharray={`${pNeg} ${c - pNeg}`} strokeDashoffset={`-${pPos + pNet}`}
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="font-mono text-lg sm:text-xl font-bold text-slate-900">
              {fmtPct(pcts.Negatif)}
            </span>
            <span className="text-[8px] sm:text-[9px] font-semibold text-slate-400 uppercase tracking-wider">
              Negatif
            </span>
          </div>
        </div>

        {/* 3 Sentiment Rows with Rich Details */}
        <div className="space-y-1.5 sm:space-y-2 mt-1 sm:mt-2">
          {/* Positif */}
          <div className="flex items-center justify-between rounded-lg bg-emerald-50/40 px-2.5 sm:px-3 py-1.5 sm:py-2 border border-emerald-100/70">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-[11px] sm:text-xs font-semibold text-emerald-900">Positif</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="font-mono text-[11px] sm:text-xs font-bold text-slate-900">
                {fmtNumber(counts.Positif)} <span className="text-[9px] sm:text-[10px] font-normal text-slate-400">({pcts.Positif}%)</span>
              </span>
              <span className="font-mono text-[10px] sm:text-[11px] font-medium text-slate-600 bg-white px-1.5 py-0.5 rounded border border-emerald-200/50">
                {likesBySent.Positif} likes
              </span>
            </div>
          </div>

          {/* Netral */}
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 sm:px-3 py-1.5 sm:py-2 border border-slate-200/70">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="h-2 w-2 rounded-full bg-slate-400" />
              <span className="text-[11px] sm:text-xs font-semibold text-slate-800">Netral</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="font-mono text-[11px] sm:text-xs font-bold text-slate-900">
                {fmtNumber(counts.Netral)} <span className="text-[9px] sm:text-[10px] font-normal text-slate-400">({pcts.Netral}%)</span>
              </span>
              <span className="font-mono text-[10px] sm:text-[11px] font-medium text-slate-600 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                {likesBySent.Netral} likes
              </span>
            </div>
          </div>

          {/* Negatif */}
          <div className="flex items-center justify-between rounded-lg bg-rose-50/40 px-2.5 sm:px-3 py-1.5 sm:py-2 border border-rose-100/70">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              <span className="text-[11px] sm:text-xs font-semibold text-rose-900">Negatif</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="font-mono text-[11px] sm:text-xs font-bold text-slate-900">
                {fmtNumber(counts.Negatif)} <span className="text-[9px] sm:text-[10px] font-normal text-slate-400">({pcts.Negatif}%)</span>
              </span>
              <span className="font-mono text-[10px] sm:text-[11px] font-bold text-rose-700 bg-white px-1.5 py-0.5 rounded border border-rose-200/50">
                {likesBySent.Negatif} likes
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stacked Progress Bar */}
      <div className="mt-3 pt-2 sm:mt-3.5 sm:pt-2.5 border-t border-slate-100">
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="bg-emerald-500" style={{ width: `${pcts.Positif || 0}%` }} />
          <div className="bg-slate-300" style={{ width: `${pcts.Netral || 0}%` }} />
          <div className="bg-rose-500" style={{ width: `${pcts.Negatif || 0}%` }} />
        </div>
      </div>
    </div>
  )
}
