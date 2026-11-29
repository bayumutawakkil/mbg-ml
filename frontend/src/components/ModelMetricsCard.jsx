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
import { Award, Brain, CheckCircle2, SlidersHorizontal, Activity } from 'lucide-react'

const CLASSES = ['Negatif', 'Netral', 'Positif']

const DOT = {
  Positif: 'bg-emerald-500',
  Netral: 'bg-slate-400',
  Negatif: 'bg-rose-500',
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
      {/* 3 Metric Cards — Standardized to KpiSection Style */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Test Accuracy */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                Akurasi Uji (Test)
              </span>
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 shrink-0">
                Optimal
              </span>
            </div>
            <div className="mt-2.5">
              <span className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {fmtPct(testAcc)}
              </span>
            </div>
          </div>
          <div className="mt-3.5 pt-2.5 border-t border-slate-100">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
              <span className="truncate">Sampel Data Uji</span>
              <span className="font-medium text-slate-600 truncate">{fmtNumber(totalSupport)} baris</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${testAcc}%` }} />
            </div>
          </div>
        </div>

        {/* Macro F1 */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                Macro F1-Score
              </span>
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 shrink-0">
                Balanced
              </span>
            </div>
            <div className="mt-2.5">
              <span className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {fmtPct(macroF1)}
              </span>
            </div>
          </div>
          <div className="mt-3.5 pt-2.5 border-t border-slate-100">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
              <span className="truncate">Keseimbangan Kelas</span>
              <span className="font-medium text-slate-600 truncate">Harmonis</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${macroF1}%` }} />
            </div>
          </div>
        </div>

        {/* Peak Val */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                Peak Val Accuracy
              </span>
              <span className="rounded-md bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-700 shrink-0">
                Epoch 4
              </span>
            </div>
            <div className="mt-2.5">
              <span className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {fmtPct(peakVal)}
              </span>
            </div>
          </div>
          <div className="mt-3.5 pt-2.5 border-t border-slate-100">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
              <span className="truncate">Titik Konvergensi</span>
              <span className="font-medium text-slate-600 truncate">EarlyStopping E4</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-purple-500 rounded-full" style={{ width: `${peakVal}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Classification Report & Confusion Matrix (7 Cols) */}
        <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3.5">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-indigo-500" />
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  Laporan Klasifikasi &amp; Matriks
                </h2>
              </div>
            </div>

            <div className="p-4 sm:p-5 space-y-5">
              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      <th className="pb-2.5">Sentimen</th>
                      <th className="pb-2.5 text-right">Precision</th>
                      <th className="pb-2.5 text-right">Recall</th>
                      <th className="pb-2.5 text-right">F1-Score</th>
                      <th className="pb-2.5 text-right">Support</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {reportRows.map((row) => (
                      <tr key={row.name} className="hover:bg-slate-50/50">
                        <td className="py-2.5 font-semibold text-slate-900">
                          <span className="inline-flex items-center gap-2">
                            <span className={`h-2 w-2 rounded-full ${DOT[row.name]}`} />
                            {row.name}
                          </span>
                        </td>
                        <td className="py-2.5 text-right font-mono">{row.precision.toFixed(4)}</td>
                        <td className="py-2.5 text-right font-mono">{row.recall.toFixed(4)}</td>
                        <td className="py-2.5 text-right font-mono font-bold text-slate-900">
                          {row.f1.toFixed(4)}
                        </td>
                        <td className="py-2.5 text-right font-mono text-slate-400">{row.support}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Confusion Matrix Visual */}
              <div className="border-t border-slate-100 pt-4">
                <div className="mb-2.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Matriks Kebingungan</span>
                  <span className="text-[10px] text-slate-400">Diagonal = Benar</span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-semibold text-slate-400">
                    <div className="text-left truncate">Aktual \ Pred</div>
                    <div>Negatif</div>
                    <div>Netral</div>
                    <div>Positif</div>
                  </div>

                  {CLASSES.map((rowLabel, i) => (
                    <div key={rowLabel} className="grid grid-cols-4 items-center gap-1.5 text-xs">
                      <div className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5 truncate">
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
                            className={`flex h-9 sm:h-10 items-center justify-center rounded-lg font-mono text-xs font-bold transition ${
                              isDiag
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : intensity > 20
                                ? 'bg-indigo-100 text-indigo-900'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                            title={`Aktual: ${rowLabel}, Prediksi: ${colLabel} (${val} sampel)`}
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
          </div>
        </section>

        {/* Learning Curves (5 Cols) */}
        <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-indigo-500" />
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  Kurva Pembelajaran
                </h2>
              </div>
            </div>

            <div className="p-4 sm:p-5">
              <div className="h-60 sm:h-64 w-full">
                {historyData.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-xs text-slate-400">
                    Data history training belum dimuat.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={historyData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis
                        dataKey="epoch"
                        axisLine={{ stroke: '#e2e8f0' }}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: '#94a3b8' }}
                        dy={4}
                      />
                      <YAxis
                        domain={[50, 100]}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: '#94a3b8' }}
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
                        dataKey="Train"
                        stroke="#0f172a"
                        strokeWidth={2}
                        dot={{ r: 2.5, fill: '#0f172a' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Val"
                        stroke="#6366f1"
                        strokeWidth={2}
                        strokeDasharray="4 4"
                        dot={{ r: 2.5, fill: '#6366f1' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="mt-3 flex items-center justify-center gap-6 text-xs text-slate-500 border-t border-slate-100 pt-2.5">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-4 bg-slate-900 rounded-full" />
                  <span>Train Acc</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-4 bg-indigo-500 rounded-full border border-dashed" />
                  <span>Val Acc</span>
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
