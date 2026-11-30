import { fmtNumber, fmtPct } from '../api'
import { PieChart } from 'lucide-react'

export default function SentimentDonutCard({ summary }) {
  const counts = summary?.counts || { Positif: 0, Netral: 0, Negatif: 0 }
  const pcts = summary?.percentages || { Positif: 0, Netral: 0, Negatif: 0 }

  // SVG Donut (Circumference = 2 * PI * 38 = 238.76)
  const c = 238.76
  const pPos = (pcts.Positif / 100) * c
  const pNet = (pcts.Netral / 100) * c
  const pNeg = (pcts.Negatif / 100) * c

  const rows = [
    { label: 'Positif', count: counts.Positif, pct: pcts.Positif, dot: 'bg-[#2B8A78]', bg: 'bg-[#EDF8F5] border-[#D3ECE5]' },
    { label: 'Netral', count: counts.Netral, pct: pcts.Netral, dot: 'bg-[#60C1E5]', bg: 'bg-[#F0F8FC] border-[#D4E8F2]' },
    { label: 'Negatif', count: counts.Negatif, pct: pcts.Negatif, dot: 'bg-[#C85A68]', bg: 'bg-[#FDF2F4] border-[#F2D5DA]' },
  ]

  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-[#D4E8F2] bg-white p-4 sm:p-5">
      <div>
        <div className="flex items-center gap-2 border-b border-[#E6F2F8] pb-3">
          <PieChart className="h-4 w-4 text-[#005A9C]" />
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#1B365D]">
            Komposisi Sentimen
          </h3>
        </div>

        <div className="relative my-4 flex items-center justify-center">
          <svg className="h-28 w-28 -rotate-90 transform sm:h-32 sm:w-32" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="38" fill="transparent" stroke="#EAF4FA" strokeWidth="10" />
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="transparent"
              stroke="#2B8A78"
              strokeWidth="10"
              strokeDasharray={`${pPos} ${c - pPos}`}
              strokeDashoffset="0"
            />
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="transparent"
              stroke="#60C1E5"
              strokeWidth="10"
              strokeDasharray={`${pNet} ${c - pNet}`}
              strokeDashoffset={`-${pPos}`}
            />
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="transparent"
              stroke="#C85A68"
              strokeWidth="10"
              strokeDasharray={`${pNeg} ${c - pNeg}`}
              strokeDashoffset={`-${pPos + pNet}`}
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="font-mono text-lg font-bold text-[#1B365D] sm:text-xl">
              {fmtPct(pcts.Negatif)}
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-wider text-[#5C7D9B]">
              Negatif
            </span>
          </div>
        </div>

        <div className="space-y-2">
          {rows.map((r) => (
            <div
              key={r.label}
              className={`flex items-center justify-between rounded-lg border px-3 py-2 ${r.bg}`}
            >
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${r.dot}`} />
                <span className="text-xs font-semibold text-[#1B365D]">{r.label}</span>
              </div>
              <span className="font-mono text-xs font-bold text-[#1B365D]">
                {fmtNumber(r.count)}{' '}
                <span className="text-[10px] font-normal text-[#5C7D9B]">({r.pct}%)</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
