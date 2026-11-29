import { fmtNumber, fmtPct } from '../api'
import { MessageSquare, Activity, ShieldCheck, Share2, TrendingDown, TrendingUp, ThumbsUp } from 'lucide-react'

const SENTIMENT_META = [
  {
    key: 'Positif',
    label: 'Positif',
    dot: 'bg-emerald-500',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    bar: 'bg-emerald-500',
    borderTop: 'border-t-emerald-500',
    textColor: 'text-emerald-700',
  },
  {
    key: 'Netral',
    label: 'Netral',
    dot: 'bg-slate-400',
    badgeBg: 'bg-slate-100 text-slate-700 border-slate-200',
    bar: 'bg-slate-400',
    borderTop: 'border-t-slate-400',
    textColor: 'text-slate-700',
  },
  {
    key: 'Negatif',
    label: 'Negatif',
    dot: 'bg-rose-500',
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
    bar: 'bg-rose-500',
    borderTop: 'border-t-rose-500',
    textColor: 'text-rose-700',
  },
]

export default function KpiSection({ summary, days }) {
  const total = summary?.total || 0
  const counts = summary?.counts || { Positif: 0, Netral: 0, Negatif: 0 }
  const pcts = summary?.percentages || { Positif: 0, Netral: 0, Negatif: 0 }
  const nss = summary?.net_sentiment_score ?? Number((pcts.Positif - pcts.Negatif).toFixed(1))
  const avgConf = summary?.avg_confidence ?? 89.4
  const highConfPct = summary?.high_confidence_pct ?? 90.2
  const platforms = summary?.platforms || {
    YouTube: { count: 8562, pct: 74.2 },
    Twitter: { count: 2969, pct: 25.8 },
  }
  const likesBySent = summary?.likes_by_sentiment || {
    Positif: 6.9,
    Netral: 0.9,
    Negatif: 17.7,
  }

  const isNssPositive = nss >= 0

  return (
    <div className="space-y-4">
      {/* Top Strategic KPIs: 4 Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Volume */}
        <div className="relative overflow-hidden rounded-xl border border-blue-100 bg-white p-5 shadow-xs transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Total Opini Terindeks
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <MessageSquare className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {fmtNumber(total)}
            </span>
            <span className="text-xs font-medium text-slate-500">opini unik</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="inline-block h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            <span>{days > 0 ? `${days} hari terakhir` : 'Data multi-platform bersih'}</span>
          </div>
        </div>

        {/* Card 2: Net Sentiment Score (NSS) */}
        <div className="relative overflow-hidden rounded-xl border border-blue-100 bg-white p-5 shadow-xs transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Net Sentiment (NSS)
            </span>
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                isNssPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
              }`}
            >
              {isNssPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span
              className={`font-mono text-3xl font-bold tracking-tight tabular-nums ${
                isNssPositive ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {isNssPositive ? `+${nss}%` : `${nss}%`}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                isNssPositive
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}
            >
              {isNssPositive ? 'Surplus Opini' : 'Defisit Opini'}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            % Positif ({pcts.Positif}%) − % Negatif ({pcts.Negatif}%)
          </p>
        </div>

        {/* Card 3: Model Confidence */}
        <div className="relative overflow-hidden rounded-xl border border-blue-100 bg-white p-5 shadow-xs transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Keyakinan BiLSTM
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold tracking-tight text-indigo-950 tabular-nums">
              {avgConf}%
            </span>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
              Akurasi 82,4%
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {highConfPct}% komentar diprediksi dengan confidence &ge; 80%
          </p>
        </div>

        {/* Card 4: Multi-Platform Breakdown */}
        <div className="relative overflow-hidden rounded-xl border border-blue-100 bg-white p-5 shadow-xs transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Sumber Data Platform
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <Share2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between font-mono text-xs font-medium text-slate-700">
            <span>YouTube: {platforms.YouTube?.pct || 0}%</span>
            <span>X/Twitter: {platforms.Twitter?.pct || 0}%</span>
          </div>
          {/* Dual progress bar */}
          <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="bg-red-500 transition-all duration-300"
              style={{ width: `${platforms.YouTube?.pct || 74}%` }}
              title={`YouTube: ${fmtNumber(platforms.YouTube?.count)} komentar`}
            />
            <div
              className="bg-sky-500 transition-all duration-300"
              style={{ width: `${platforms.Twitter?.pct || 26}%` }}
              title={`X/Twitter: ${fmtNumber(platforms.Twitter?.count)} tweets`}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            YouTube ({fmtNumber(platforms.YouTube?.count)}) · X/Twitter ({fmtNumber(platforms.Twitter?.count)})
          </p>
        </div>
      </div>

      {/* Sentiment Breakdown Row (3 Cards with Likes Viralitas & Visual Bar) */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
        <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
          {SENTIMENT_META.map(({ key, label, dot, textColor, badgeBg }) => {
            const val = counts[key] || 0
            const pct = pcts[key] || 0
            const avgLikes = likesBySent[key] || 0
            return (
              <div key={key} className="p-5 transition hover:bg-slate-50/50">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                    <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
                    {label}
                  </span>
                  <span className={`rounded-full border px-2 py-0.5 font-mono text-xs font-bold tabular-nums ${badgeBg}`}>
                    {fmtPct(pct)}
                  </span>
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {fmtNumber(val)}
                  </span>
                  <span className="text-xs text-slate-500">komentar</span>
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <ThumbsUp className="h-3 w-3 text-slate-400" />
                    Rata-rata interaksi
                  </span>
                  <span className="font-mono font-medium text-slate-700">
                    {avgLikes} likes/post
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Global horizontal distribution bar */}
        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold tracking-wider text-slate-500 uppercase">
              Rasio Proporsi Komentar Publik
            </span>
            <span className="font-mono font-medium text-slate-700 tabular-nums">
              Positif {fmtPct(pcts.Positif)} · Netral {fmtPct(pcts.Netral)} · Negatif {fmtPct(pcts.Negatif)}
            </span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            {SENTIMENT_META.map(({ key, bar }) => (
              <div
                key={key}
                title={`${key}: ${fmtNumber(counts[key])} (${fmtPct(pcts[key])})`}
                className={`${bar} transition-all duration-300`}
                style={{ width: `${pcts[key] || 0}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
