import { fmtNumber } from '../api'
import {
  TrendingDown,
  TrendingUp,
  MessageSquare,
  ShieldCheck,
  Share2,
} from 'lucide-react'

export default function KpiSection({ summary, days }) {
  const total = summary?.total || 0
  const pcts = summary?.percentages || { Positif: 0, Netral: 0, Negatif: 0 }
  const nss = summary?.net_sentiment_score ?? Number((pcts.Positif - pcts.Negatif).toFixed(1))
  const avgConf = summary?.avg_confidence ?? 89.4
  const platforms = summary?.platforms || {
    YouTube: { count: 8562, pct: 74.2 },
    Twitter: { count: 2969, pct: 25.8 },
  }

  const isNssPositive = nss >= 0

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {/* Card 1: Total Comments */}
      <div className="rounded-xl bg-white p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
              Total Komentar
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
              <MessageSquare className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5">
            <span className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {fmtNumber(total)}
            </span>
          </div>
        </div>
        <div className="mt-3.5 pt-2.5 border-t border-slate-100">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
            <span className="truncate">Cakupan Data</span>
            <span className="font-medium text-slate-600 truncate">{days > 0 ? `${days} Hari` : 'Semua'}</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 rounded-full" style={{ width: '100%' }} />
          </div>
        </div>
      </div>

      {/* Card 2: Net Sentiment Score (NSS) */}
      <div className="rounded-xl bg-white p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
              Net Sentiment
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                isNssPositive
                  ? 'text-emerald-700 bg-emerald-50'
                  : 'text-rose-700 bg-rose-50'
              }`}
            >
              {isNssPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {isNssPositive ? 'Surplus' : 'Defisit'}
            </span>
          </div>
          <div className="mt-2.5">
            <span
              className={`font-mono text-xl sm:text-2xl font-bold tracking-tight tabular-nums ${
                isNssPositive ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {isNssPositive ? `+${nss}%` : `${nss}%`}
            </span>
          </div>
        </div>
        <div className="mt-3.5 pt-2.5 border-t border-slate-100">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
            <span className="truncate">Pos vs Neg</span>
            <span className="font-medium text-slate-600 truncate">{pcts.Positif}% / {pcts.Negatif}%</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${isNssPositive ? 'bg-emerald-500' : 'bg-rose-500'}`}
              style={{ width: `${Math.min(100, Math.abs(nss) * 2)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Card 3: Model Confidence */}
      <div className="rounded-xl bg-white p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
              Confidence
            </span>
            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md shrink-0">
              82,4% Acc
            </span>
          </div>
          <div className="mt-2.5">
            <span className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {avgConf}%
            </span>
          </div>
        </div>
        <div className="mt-3.5 pt-2.5 border-t border-slate-100">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
            <span className="truncate">Yakin &ge;80%</span>
            <span className="font-medium text-slate-600 truncate">90,2%</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${avgConf}%` }} />
          </div>
        </div>
      </div>

      {/* Card 4: Platform Breakdown */}
      <div className="rounded-xl bg-white p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
              Platform
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 shrink-0">
              <Share2 className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between font-mono text-xs sm:text-sm font-bold text-slate-800">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              YT {platforms.YouTube?.pct || 74}%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-500" />
              X {platforms.Twitter?.pct || 26}%
            </span>
          </div>
        </div>
        <div className="mt-3.5 pt-2.5 border-t border-slate-100">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
            <span className="truncate">Rasio Data</span>
            <span className="font-medium text-slate-600 truncate">{fmtNumber(platforms.YouTube?.count)} / {fmtNumber(platforms.Twitter?.count)}</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
            <div className="h-full bg-rose-500" style={{ width: `${platforms.YouTube?.pct || 74.2}%` }} />
            <div className="h-full bg-sky-500" style={{ width: `${platforms.Twitter?.pct || 25.8}%` }} />
          </div>
        </div>
      </div>
    </div>
  )
}
