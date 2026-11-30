import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { fmtNumber, fmtPct } from '../api'
import { SlidersHorizontal, Activity } from 'lucide-react'

const CLASSES = ['Negatif', 'Netral', 'Positif']

const DOT = {
  Positif: 'bg-[#2B8A78]',
  Netral: 'bg-[#60C1E5]',
  Negatif: 'bg-[#C85A68]',
}

export default function ModelMetricsCard({ metrics }) {
  const cm = metrics?.confusion_matrix || [
    [422, 42, 52],
    [26, 223, 11],
    [47, 25, 306],
  ]
  const hist = metrics?.training_history || { accuracy: [], val_accuracy: [] }
  const reportRows = CLASSES.map((name, i) => {
    const support = cm[i].reduce((a, b) => a + b, 0)
    const predCol = cm.reduce((a, r) => a + r[i], 0)
    const precision = predCol ? cm[i][i] / predCol : 0
    const recall = support ? cm[i][i] / support : 0
    const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0
    return { name, precision, recall, f1, support }
  })

  const totalSupport = reportRows.reduce((a, r) => a + r.support, 0)
  const testAcc = (metrics?.test_accuracy || 0) * 100
  const macroF1 = (metrics?.classification_report?.['macro avg']?.['f1-score'] || 0) * 100
  const peakVal = hist.val_accuracy?.length ? Math.max(...hist.val_accuracy) * 100 : 0
  const maxCell = Math.max(1, ...cm.flat())

  const historyData = (hist.accuracy || []).map((acc, idx) => ({
    epoch: `E${idx + 1}`,
    Train: Number((acc * 100).toFixed(2)),
    Val: Number(((hist.val_accuracy?.[idx] || 0) * 100).toFixed(2)),
  }))

  return (
    <div className="space-y-5">
      {/* 3 Clean Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col justify-between rounded-xl border border-[#D4E8F2] bg-white p-4 sm:p-5">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C7D9B]">
              Akurasi Uji
            </span>
            <div className="mt-2 font-mono text-2xl font-bold text-[#1B365D] tabular-nums">
              {fmtPct(testAcc)}
            </div>
          </div>
          <div className="mt-3 border-t border-[#E6F2F8] pt-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#5C7D9B]">
              <span>Data Uji</span>
              <span className="font-semibold text-[#1B365D]">{fmtNumber(totalSupport)}</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAF4FA]">
              <div className="h-full rounded-full bg-[#005A9C]" style={{ width: `${testAcc}%` }} />
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#D4E8F2] bg-white p-4 sm:p-5">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C7D9B]">
              Macro F1-Score
            </span>
            <div className="mt-2 font-mono text-2xl font-bold text-[#1B365D] tabular-nums">
              {fmtPct(macroF1)}
            </div>
          </div>
          <div className="mt-3 border-t border-[#E6F2F8] pt-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#5C7D9B]">
              <span>3 Kelas</span>
              <span className="font-semibold text-[#1B365D]">Seimbang</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAF4FA]">
              <div className="h-full rounded-full bg-[#60C1E5]" style={{ width: `${macroF1}%` }} />
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#D4E8F2] bg-white p-4 sm:p-5">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C7D9B]">
              Peak Val Accuracy
            </span>
            <div className="mt-2 font-mono text-2xl font-bold text-[#1B365D] tabular-nums">
              {fmtPct(peakVal)}
            </div>
          </div>
          <div className="mt-3 border-t border-[#E6F2F8] pt-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#5C7D9B]">
              <span>EarlyStopping</span>
              <span className="font-semibold text-[#1B365D]">Epoch 4</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAF4FA]">
              <div className="h-full rounded-full bg-[#1B365D]" style={{ width: `${peakVal}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Classification Report & Confusion Matrix */}
        <section className="overflow-hidden rounded-xl border border-[#D4E8F2] bg-white lg:col-span-7">
          <div className="flex items-center gap-2 border-b border-[#E6F2F8] px-5 py-3.5">
            <SlidersHorizontal className="h-4 w-4 text-[#005A9C]" />
            <h2 className="text-xs font-bold uppercase tracking-wide text-[#1B365D]">
              Laporan Klasifikasi &amp; Confusion Matrix
            </h2>
          </div>

          <div className="space-y-5 p-4 sm:p-5">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D4E8F2] text-[10px] font-bold uppercase tracking-wider text-[#5C7D9B]">
                    <th className="pb-2.5">Sentimen</th>
                    <th className="pb-2.5 text-right">Precision</th>
                    <th className="pb-2.5 text-right">Recall</th>
                    <th className="pb-2.5 text-right">F1-Score</th>
                    <th className="pb-2.5 text-right">Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6F2F8] text-[#3B5978]">
                  {reportRows.map((row) => (
                    <tr key={row.name} className="hover:bg-[#F4F9FC]">
                      <td className="py-2.5 font-semibold text-[#1B365D]">
                        <span className="inline-flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${DOT[row.name]}`} />
                          {row.name}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-mono">{row.precision.toFixed(4)}</td>
                      <td className="py-2.5 text-right font-mono">{row.recall.toFixed(4)}</td>
                      <td className="py-2.5 text-right font-mono font-bold text-[#1B365D]">
                        {row.f1.toFixed(4)}
                      </td>
                      <td className="py-2.5 text-right font-mono text-[#6B859E]">{row.support}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[#E6F2F8] pt-4">
              <div className="flex flex-col gap-1.5">
                <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-semibold text-[#5C7D9B]">
                  <div className="truncate text-left">Aktual \ Pred</div>
                  <div>Negatif</div>
                  <div>Netral</div>
                  <div>Positif</div>
                </div>

                {CLASSES.map((rowLabel, i) => (
                  <div key={rowLabel} className="grid grid-cols-4 items-center gap-1.5 text-xs">
                    <div className="flex items-center gap-1.5 truncate text-[11px] font-semibold text-[#3B5978]">
                      <span className={`h-1.5 w-1.5 rounded-full ${DOT[rowLabel]}`} />
                      {rowLabel}
                    </div>
                    {CLASSES.map((colLabel, j) => {
                      const val = cm[i][j]
                      const isDiag = i === j
                      const intensity = Math.round((val / maxCell) * 100)
                      return (
                        <div
                          key={colLabel}
                          className={`flex h-9 items-center justify-center rounded-lg font-mono text-xs font-bold sm:h-10 ${
                            isDiag
                              ? 'bg-[#005A9C] text-white'
                              : intensity > 20
                              ? 'bg-[#D6EEF8] text-[#1B365D]'
                              : 'bg-[#F0F7FB] text-[#5C7D9B]'
                          }`}
                        >
                          {val}
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Learning Curves */}
        <section className="overflow-hidden rounded-xl border border-[#D4E8F2] bg-white lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-[#E6F2F8] px-5 py-3.5">
            <Activity className="h-4 w-4 text-[#005A9C]" />
            <h2 className="text-xs font-bold uppercase tracking-wide text-[#1B365D]">
              Kurva Epoch
            </h2>
          </div>

          <div className="p-4 sm:p-5">
            <div className="h-60 w-full sm:h-64">
              {historyData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-xs text-[#6B859E]">
                  Data kurva belum tersedia.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={historyData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAF4FA" />
                    <XAxis
                      dataKey="epoch"
                      axisLine={{ stroke: '#D4E8F2' }}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: '#6B859E' }}
                      dy={4}
                    />
                    <YAxis
                      domain={[50, 100]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: '#6B859E' }}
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
                      dataKey="Train"
                      stroke="#1B365D"
                      strokeWidth={2}
                      dot={{ r: 2.5, fill: '#1B365D' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Val"
                      stroke="#60C1E5"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      dot={{ r: 2.5, fill: '#60C1E5' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="mt-3 flex items-center justify-center gap-6 border-t border-[#E6F2F8] pt-2.5 text-xs text-[#4B6B8A]">
              <span className="flex items-center gap-2">
                <span className="h-2 w-4 rounded-full bg-[#1B365D]" />
                <span>Train Acc</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-4 rounded-full bg-[#60C1E5]" />
                <span>Val Acc</span>
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
