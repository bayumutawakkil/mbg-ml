import { useState } from 'react'
import {
  ArrowRight,
  Shuffle,
  Upload,
  Download,
  Sparkles,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react'
import { api, fmtNumber, fmtPct } from '../api'

const SAMPLE_PROMPTS = [
  { label: 'Apresiasi', text: 'Program makan bergizi gratis sangat membantu kebutuhan nutrisi anak sekolah di daerah kami.' },
  { label: 'Keluhan', text: 'Sayangnya makanannya sering basi dan terlambat dibagikan ke siswa sekolah.' },
  { label: 'Pertanyaan', text: 'Hari ini jadwal pembagian MBG di SD Negeri 01 dimulai pukul berapa ya?' },
]

const STATUS_STYLE = {
  Positif: {
    dot: 'bg-emerald-500',
    text: 'text-emerald-700',
    badge: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    bar: 'bg-emerald-500',
  },
  Netral: {
    dot: 'bg-slate-400',
    text: 'text-slate-700',
    badge: 'bg-slate-100 border-slate-200 text-slate-700',
    bar: 'bg-slate-400',
  },
  Negatif: {
    dot: 'bg-rose-500',
    text: 'text-rose-700',
    badge: 'bg-rose-50 border-rose-200 text-rose-700',
    bar: 'bg-rose-500',
  },
}

export default function LivePredictCard() {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingRandom, setLoadingRandom] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const [batchFile, setBatchFile] = useState(null)
  const [batchLoading, setBatchLoading] = useState(false)
  const [batchResult, setBatchResult] = useState(null)
  const [batchError, setBatchError] = useState('')

  async function handleRandom() {
    setLoadingRandom(true)
    setError('')
    try {
      const data = await api.getRandomComment()
      const item = data?.items?.[0]
      if (item?.comment_asli) {
        setText(item.comment_asli)
        setResult(null)
      }
    } catch {
      setError('Gagal memuat sampel acak.')
    } finally {
      setLoadingRandom(false)
    }
  }

  async function handlePredict(e) {
    e.preventDefault()
    if (!text.trim()) return
    setLoading(true)
    setError('')
    try {
      const res = await api.predictSingle(text.trim())
      const rawProbs = res.probabilitas || res.probabilities
      const probabilities = rawProbs
        ? Object.fromEntries(
            ['Positif', 'Netral', 'Negatif'].map((cat) => {
              const val = Number(rawProbs[cat] || 0)
              const pct = val <= 1 ? val * 100 : val
              return [cat, Number(pct.toFixed(1))]
            }),
          )
        : null
      setResult({ ...res, probabilities })
    } catch (err) {
      setError(err.message || 'Gagal melakukan prediksi.')
    } finally {
      setLoading(false)
    }
  }

  async function handleBatchSubmit(e) {
    e.preventDefault()
    if (!batchFile) return
    setBatchLoading(true)
    setBatchError('')
    try {
      const res = await api.predictBatch(batchFile)
      setBatchResult(res)
    } catch (err) {
      setBatchError(err.message || 'Gagal memproses batch CSV.')
    } finally {
      setBatchLoading(false)
    }
  }

  function downloadBatchResult() {
    const items = batchResult?.items || batchResult?.results || []
    if (!items.length) return
    const header = 'id,teks_asli,teks_bersih,sentimen,confidence_pct,prob_negatif,prob_netral,prob_positif\n'
    const rows = items
      .map((r, i) => {
        const asli = String(r.teks_asli ?? r.comment ?? '').replace(/"/g, '""')
        const bersih = String(r.teks_bersih ?? '').replace(/"/g, '""')
        return `${i + 1},"${asli}","${bersih}",${r.sentimen},${r.confidence_pct},${r.prob_negatif ?? ''},${r.prob_netral ?? ''},${r.prob_positif ?? ''}`
      })
      .join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'hasil_prediksi_batch_mbg.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const batchItems = batchResult?.items || batchResult?.results || []
  const batchTotal = batchResult?.total_predicted ?? batchResult?.total_processed ?? batchItems.length
  const batchCounts = batchResult?.summary || batchResult?.counts || {}

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Single Live Inference (7 Cols) */}
      <section className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs lg:col-span-7">
        <div>
          <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-500" />
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Uji Sentimen Real-Time
              </h2>
            </div>
            <span className="flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
              BiLSTM
            </span>
          </div>

          <div className="p-4 sm:p-5">
            <form onSubmit={handlePredict} className="space-y-3">
              <div className="relative">
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Ketik atau tempel opini publik terkait MBG..."
                  className="w-full resize-none rounded-lg border border-slate-200/80 bg-slate-50/50 p-3 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
                <div className="absolute right-2.5 bottom-2 text-[10px] text-slate-400 font-mono">
                  {text.length}/1000
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleRandom}
                  disabled={loadingRandom}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <Shuffle className="h-3.5 w-3.5 text-slate-400" />
                  {loadingRandom ? 'Memuat...' : 'Sampel Acak'}
                </button>

                <button
                  type="submit"
                  disabled={loading || !text.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-40"
                >
                  {loading ? 'Memproses...' : 'Analisis Sentimen'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>

            {/* Quick Sample Prompts as Clean Chips */}
            <div className="mt-4 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Skenario:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_PROMPTS.map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setText(sample.text)
                        setResult(null)
                      }}
                      className="rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:border-slate-300 hover:bg-white"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                <span>{error}</span>
              </div>
            )}

            {/* Prediction Output Card */}
            {result && (
              <div className="mt-4 rounded-lg border border-slate-200/80 bg-slate-50/50 p-3.5">
                <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${STATUS_STYLE[result.sentimen].dot}`} />
                    <span className={`text-sm font-bold ${STATUS_STYLE[result.sentimen].text}`}>
                      Sentimen {result.sentimen}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-800">
                    Keyakinan {fmtPct(result.confidence_pct)}
                  </span>
                </div>

                {result.probabilities && (
                  <div className="mt-3 space-y-1.5">
                    {['Positif', 'Netral', 'Negatif'].map((cat) => {
                      const prob = result.probabilities[cat] || 0
                      const isWinner = result.sentimen === cat
                      return (
                        <div key={cat} className="flex items-center gap-2 text-xs">
                          <span className={`w-14 font-medium ${isWinner ? 'font-bold text-slate-900' : 'text-slate-500'}`}>
                            {cat}
                          </span>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/70">
                            <div
                              className={`h-full ${STATUS_STYLE[cat].bar}`}
                              style={{ width: `${prob}%` }}
                            />
                          </div>
                          <span className="w-10 text-right font-mono text-[11px] font-semibold text-slate-600">
                            {prob}%
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Batch CSV Inference (5 Cols) */}
      <section className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs lg:col-span-5">
        <div>
          <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3.5">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-indigo-500" />
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Klasifikasi Batch (CSV)
              </h2>
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <form onSubmit={handleBatchSubmit} className="space-y-4">
              <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 p-6 text-center cursor-pointer hover:bg-slate-50 hover:border-indigo-300 transition">
                <Upload className="h-6 w-6 text-indigo-500 mb-2" />
                <span className="text-xs font-semibold text-slate-700">
                  {batchFile ? batchFile.name : 'Pilih file CSV'}
                </span>
                <span className="text-[10px] text-slate-400 mt-1">
                  Kolom wajib: comment atau komentar
                </span>
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => setBatchFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>

              <button
                type="submit"
                disabled={batchLoading || !batchFile}
                className="w-full rounded-lg bg-slate-800 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-900 transition disabled:opacity-40"
              >
                {batchLoading ? 'Memproses Batch...' : 'Mulai Prediksi Batch'}
              </button>
            </form>

            {batchError && (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">
                {batchError}
              </div>
            )}

            {batchResult && (
              <div className="mt-4 rounded-lg border border-slate-200/80 bg-slate-50/50 p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800 mb-2">
                  <span>{fmtNumber(batchTotal)} baris diproses</span>
                  <button
                    type="button"
                    onClick={downloadBatchResult}
                    className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800"
                  >
                    <Download className="h-3 w-3" />
                    Unduh CSV
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded bg-emerald-50 p-1.5 text-emerald-800">
                    <div className="text-[10px]">Positif</div>
                    <div className="font-mono font-bold">{fmtNumber(batchCounts.Positif || 0)}</div>
                  </div>
                  <div className="rounded bg-slate-100 p-1.5 text-slate-800">
                    <div className="text-[10px]">Netral</div>
                    <div className="font-mono font-bold">{fmtNumber(batchCounts.Netral || 0)}</div>
                  </div>
                  <div className="rounded bg-rose-50 p-1.5 text-rose-800">
                    <div className="text-[10px]">Negatif</div>
                    <div className="font-mono font-bold">{fmtNumber(batchCounts.Negatif || 0)}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
