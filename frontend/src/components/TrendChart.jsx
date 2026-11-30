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
    <section className="flex h-full flex-col justify-between overflow-hidden rounded-xl border border-[#D4E8F2] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6F2F8] px-4 py-3 sm:px-5 sm:py-3.5">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#005A9C]" />
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#1B365D]">
            Tren Harian
          </h2>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium text-[#4B6B8A]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#2B8A78]" /> Positif
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#60C1E5]" /> Netral
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#C85A68]" /> Negatif
          </span>
        </div>
      </div>

      <div className="flex min-h-[250px] flex-1 flex-col justify-center p-3 sm:min-h-[310px] sm:p-5">
        {chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-[#6B859E]">
            Data tren belum tersedia.
          </div>
        ) : (
          <div className="h-56 w-full sm:h-68">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAF4FA" />
                <XAxis
                  dataKey="label"
                  axisLine={{ stroke: '#D4E8F2' }}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#6B859E' }}
                  dy={4}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#6B859E' }}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1B365D',
                    border: '1px solid rgba(160,224,239,0.25)',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '11px',
                    padding: '6px 10px',
                  }}
                  itemStyle={{ color: '#ffffff', padding: '1px 0' }}
                  labelStyle={{ color: '#A0E0EF', marginBottom: '2px', fontSize: '10px', fontWeight: 600 }}
                />
                <Line
                  type="monotone"
                  dataKey="Positif"
                  stroke="#2B8A78"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 3.5, fill: '#2B8A78', strokeWidth: 0 }}
                />
                <Line
                  type="monotone"
                  dataKey="Netral"
                  stroke="#60C1E5"
                  strokeWidth={1.75}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={{ r: 3.5, fill: '#60C1E5', strokeWidth: 0 }}
                />
                <Line
                  type="monotone"
                  dataKey="Negatif"
                  stroke="#C85A68"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 3.5, fill: '#C85A68', strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  )
}
