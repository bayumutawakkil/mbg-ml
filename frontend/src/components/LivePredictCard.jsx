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
import BatchInsightDashboard from './BatchInsightDashboard'

const SAMPLE_PROMPTS = [
  { label: 'Apresiasi', text: 'Program makan bergizi gratis sangat membantu kebutuhan nutrisi anak sekolah di daerah kami.' },
  { label: 'Keluhan', text: 'Sayangnya makanannya sering basi dan terlambat dibagikan ke siswa sekolah.' },
  { label: 'Pertanyaan', text: 'Hari ini jadwal pembagian MBG di SD Negeri 01 dimulai pukul berapa ya?' },
]

const STATUS_STYLE = {
  Positif: { dot: 'bg-[#2B8A78]', text: 'text-[#247666]', bar: 'bg-[#2B8A78]' },
  Netral: { dot: 'bg-[#60C1E5]', text: 'text-[#005A9C]', bar: 'bg-[#60C1E5]' },
  Negatif: { dot: 'bg-[#C85A68]', text: 'text-[#B44A58]', bar: 'bg-[#C85A68]' },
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
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Single Live Inference */}
      <section className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#D4E8F2] bg-white lg:col-span-7">
        <div>
          <div className="flex items-center gap-2 border-b border-[#E6F2F8] px-5 py-3.5">
            <Sparkles className="h-4 w-4 text-[#005A9C]" />
            <h2 className="text-xs font-bold uppercase tracking-wide text-[#1B365D]">
              Uji Sentimen Teks
            </h2>
          </div>

          <div className="p-4 sm:p-5">
            <form onSubmit={handlePredict} className="space-y-3">
              <div className="relative">
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Tulis komentar terkait MBG..."
                  className="w-full resize-none rounded-lg border border-[#D4E8F2] bg-[#F8FCFE] p-3 text-xs text-[#1B365D] placeholder:text-[#7E98B0] outline-none transition focus:border-[#005A9C] focus:bg-white"
                />
                <div className="absolute right-2.5 bottom-2 font-mono text-[10px] text-[#7E98B0]">
                  {text.length}/1000
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleRandom}
                  disabled={loadingRandom}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4E8F2] bg-white px-3 py-1.5 text-xs font-semibold text-[#3B5978] transition-colors hover:bg-[#EEF7FB] disabled:opacity-50"
                >
                  <Shuffle className="h-3.5 w-3.5 text-[#5C7D9B]" />
                  {loadingRandom ? 'Memuat...' : 'Sampel Acak'}
                </button>

                <button
                  type="submit"
                  disabled={loading || !text.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#005A9C] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1B365D] disabled:opacity-40"
                >
                  {loading ? 'Memproses...' : 'Analisis'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>

            <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-[#E6F2F8] pt-3">
              {SAMPLE_PROMPTS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setText(sample.text)
                    setResult(null)
                  }}
                  className="rounded-md border border-[#D4E8F2] bg-[#F4F9FC] px-2.5 py-0.5 text-[11px] font-medium text-[#3B5978] transition-colors hover:bg-[#E4F2F9]"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {error && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#F0CFD5] bg-[#FDF2F4] p-2.5 text-xs text-[#B44A58]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {result && (
              <div className="mt-4 rounded-lg border border-[#D4E8F2] bg-[#F8FCFE] p-3.5">
                <div className="flex items-center justify-between border-b border-[#E6F2F8] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${STATUS_STYLE[result.sentimen].dot}`} />
                    <span className={`text-sm font-bold ${STATUS_STYLE[result.sentimen].text}`}>
                      {result.sentimen}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#1B365D]">
                    {fmtPct(result.confidence_pct)}
                  </span>
                </div>

                {result.probabilities && (
                  <div className="mt-3 space-y-1.5">
                    {['Positif', 'Netral', 'Negatif'].map((cat) => {
                      const prob = result.probabilities[cat] || 0
                      const isWinner = result.sentimen === cat
                      return (
                        <div key={cat} className="flex items-center gap-2 text-xs">
                          <span className={`w-14 ${isWinner ? 'font-bold text-[#1B365D]' : 'text-[#5C7D9B]'}`}>
                            {cat}
                          </span>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E6F2F8]">
                            <div
                              className={`h-full rounded-full ${STATUS_STYLE[cat].bar}`}
                              style={{ width: `${prob}%` }}
                            />
                          </div>
                          <span className="w-11 text-right font-mono text-[11px] font-semibold text-[#3B5978]">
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

      {/* Batch CSV Inference */}
      <section className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#D4E8F2] bg-white lg:col-span-5">
        <div>
          <div className="flex items-center gap-2 border-b border-[#E6F2F8] px-5 py-3.5">
            <FileSpreadsheet className="h-4 w-4 text-[#005A9C]" />
            <h2 className="text-xs font-bold uppercase tracking-wide text-[#1B365D]">
              Klasifikasi Batch (CSV)
            </h2>
          </div>

          <div className="p-4 sm:p-5">
            <form onSubmit={handleBatchSubmit} className="space-y-4">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#BFE0EE] bg-[#F4F9FC] p-6 text-center transition-colors hover:border-[#005A9C] hover:bg-[#EAF6FB]">
                <Upload className="mb-2 h-6 w-6 text-[#005A9C]" />
                <span className="text-xs font-semibold text-[#1B365D]">
                  {batchFile ? batchFile.name : 'Pilih file .csv (kolom: komentar)'}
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
                className="w-full rounded-lg bg-[#005A9C] py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1B365D] disabled:opacity-40"
              >
                {batchLoading ? 'Memproses...' : 'Mulai Prediksi Batch'}
              </button>
            </form>

            {batchError && (
              <div className="mt-3 rounded-lg border border-[#F0CFD5] bg-[#FDF2F4] p-2.5 text-xs text-[#B44A58]">
                {batchError}
              </div>
            )}

            {batchResult && (
              <div className="mt-4 rounded-lg border border-[#D4E8F2] bg-[#F8FCFE] p-3.5">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#1B365D]">
                  <span>{fmtNumber(batchTotal)} baris</span>
                  <button
                    type="button"
                    onClick={downloadBatchResult}
                    className="inline-flex items-center gap-1 text-[#005A9C] hover:text-[#1B365D]"
                  >
                    <Download className="h-3 w-3" />
                    Unduh CSV
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-[#EDF8F5] p-1.5 text-[#247666]">
                    <div className="text-[10px]">Positif</div>
                    <div className="font-mono font-bold">{fmtNumber(batchCounts.Positif || 0)}</div>
                  </div>
                  <div className="rounded-lg bg-[#EEF7FB] p-1.5 text-[#1B365D]">
                    <div className="text-[10px]">Netral</div>
                    <div className="font-mono font-bold">{fmtNumber(batchCounts.Netral || 0)}</div>
                  </div>
                  <div className="rounded-lg bg-[#FDF2F4] p-1.5 text-[#B44A58]">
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

      {/* Dynamic Batch Insight Dashboard (muncul otomatis setelah prediksi batch) */}
      {batchResult && (
        <BatchInsightDashboard
          batchResult={batchResult}
          onDownload={downloadBatchResult}
          onReset={() => setBatchResult(null)}
        />
      )}
    </div>
  )
}
