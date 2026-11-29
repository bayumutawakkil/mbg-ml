import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { Activity } from 'lucide-react'

function formatDateLabel(dateStr) {
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

export default function TrendChart({ series = [] }) {
  const chartData = series.map((item) => ({
    ...item,
    label: formatDateLabel(item.date),
  }))

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs flex flex-col justify-between h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-b border-slate-100 bg-white px-4 py-3 sm:px-5 sm:py-3.5">
        <div className="flex items-center gap-2">
          <Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-indigo-500" />
          <h2 className="text-[11px] sm:text-xs font-bold text-slate-900 uppercase tracking-wide">
            Dinamika Tren Harian
          </h2>
        </div>
        <div className="flex items-center gap-2.5 sm:gap-3.5 text-[11px] sm:text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-emerald-500" /> Positif
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-slate-400" /> Netral
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-rose-500" /> Negatif
          </span>
        </div>
      </div>

      <div className="p-3 sm:p-5 flex-1 flex flex-col justify-center min-h-[260px] sm:min-h-[340px]">
        {chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Data tren harian belum tersedia.
          </div>
        ) : (
          <div className="h-56 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="label"
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  dy={4}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#192038',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '11px',
                    padding: '5px 8px',
                  }}
                  itemStyle={{ color: '#ffffff', padding: '1px 0' }}
                  labelStyle={{ color: '#94a3b8', marginBottom: '2px', fontSize: '10px', fontWeight: 600 }}
                />
                <Line
                  type="monotone"
                  dataKey="Positif"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 3, fill: '#10b981', strokeWidth: 0 }}
                />
                <Line
                  type="monotone"
                  dataKey="Netral"
                  stroke="#94a3b8"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={{ r: 3, fill: '#94a3b8', strokeWidth: 0 }}
                />
                <Line
                  type="monotone"
                  dataKey="Negatif"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 3, fill: '#f43f5e', strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="px-4 py-2 sm:px-5 sm:py-2.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-[10px] sm:text-[11px] text-slate-400">
        <span>Volume komentar per hari</span>
        <span className="font-medium text-slate-500">BiLSTM Inference</span>
      </div>
    </section>
  )
}
