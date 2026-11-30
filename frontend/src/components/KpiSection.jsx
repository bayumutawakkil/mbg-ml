import { fmtNumber } from '../api'
import { MessageSquare, Share2 } from 'lucide-react'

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
      <div className="flex flex-col justify-between rounded-xl border border-[#D4E8F2] bg-white p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between">
            <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-[#5C7D9B]">
              Total Komentar
            </span>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EAF6FB] text-[#005A9C]">
              <MessageSquare className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5">
            <span className="font-mono text-xl font-bold tracking-tight text-[#1B365D] tabular-nums sm:text-2xl">
              {fmtNumber(total)}
            </span>
          </div>
        </div>
        <div className="mt-3 border-t border-[#E6F2F8] pt-2.5">
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#5C7D9B]">
            <span>Rentang</span>
            <span className="font-semibold text-[#1B365D]">{days > 0 ? `${days} Hari` : 'Semua'}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAF4FA]">
            <div className="h-full rounded-full bg-[#005A9C]" style={{ width: '100%' }} />
          </div>
        </div>
      </div>

      {/* Card 2: Net Sentiment Score */}
      <div className="flex flex-col justify-between rounded-xl border border-[#D4E8F2] bg-white p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between">
            <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-[#5C7D9B]">
              Net Sentiment
            </span>
          </div>
          <div className="mt-2.5">
            <span
              className={`font-mono text-xl font-bold tracking-tight tabular-nums sm:text-2xl ${
                isNssPositive ? 'text-[#2B8A78]' : 'text-[#C85A68]'
              }`}
            >
              {isNssPositive ? `+${nss}%` : `${nss}%`}
            </span>
          </div>
        </div>
        <div className="mt-3 border-t border-[#E6F2F8] pt-2.5">
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#5C7D9B]">
            <span>Pos / Neg</span>
            <span className="font-semibold text-[#1B365D]">
              {pcts.Positif}% / {pcts.Negatif}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAF4FA]">
            <div
              className={`h-full rounded-full ${isNssPositive ? 'bg-[#2B8A78]' : 'bg-[#C85A68]'}`}
              style={{ width: `${Math.min(100, Math.abs(nss) * 2)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Card 3: Model Confidence */}
      <div className="flex flex-col justify-between rounded-xl border border-[#D4E8F2] bg-white p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between">
            <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-[#5C7D9B]">
              Confidence
            </span>
          </div>
          <div className="mt-2.5">
            <span className="font-mono text-xl font-bold tracking-tight text-[#1B365D] tabular-nums sm:text-2xl">
              {avgConf}%
            </span>
          </div>
        </div>
        <div className="mt-3 border-t border-[#E6F2F8] pt-2.5">
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#5C7D9B]">
            <span>Akurasi Uji</span>
            <span className="font-semibold text-[#1B365D]">82,4%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAF4FA]">
            <div className="h-full rounded-full bg-[#60C1E5]" style={{ width: `${avgConf}%` }} />
          </div>
        </div>
      </div>

      {/* Card 4: Platform */}
      <div className="flex flex-col justify-between rounded-xl border border-[#D4E8F2] bg-white p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between">
            <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-[#5C7D9B]">
              Platform
            </span>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EAF6FB] text-[#005A9C]">
              <Share2 className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between font-mono text-xs font-bold text-[#1B365D] sm:text-sm">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#005A9C]" />
              YT {platforms.YouTube?.pct || 74}%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#60C1E5]" />
              X {platforms.Twitter?.pct || 26}%
            </span>
          </div>
        </div>
        <div className="mt-3 border-t border-[#E6F2F8] pt-2.5">
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#5C7D9B]">
            <span>Jumlah</span>
            <span className="truncate font-semibold text-[#1B365D]">
              {fmtNumber(platforms.YouTube?.count)} / {fmtNumber(platforms.Twitter?.count)}
            </span>
          </div>
          <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-[#EAF4FA]">
            <div className="h-full bg-[#005A9C]" style={{ width: `${platforms.YouTube?.pct || 74.2}%` }} />
            <div className="h-full bg-[#60C1E5]" style={{ width: `${platforms.Twitter?.pct || 25.8}%` }} />
          </div>
        </div>
      </div>
    </div>
  )
}
