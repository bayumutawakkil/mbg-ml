import { useMemo, useState } from 'react'
import {
  BarChart3,
  Download,
  Lightbulb,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { fmtNumber, fmtPct } from '../api'

const STOPWORDS_ID = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'ini', 'itu', 'untuk', 'dengan', 'pada',
  'adalah', 'atau', 'juga', 'sudah', 'akan', 'bisa', 'ada', 'tidak', 'bukan',
  'saja', 'aja', 'karena', 'agar', 'supaya', 'kalau', 'kalo', 'jika', 'tapi',
  'tetapi', 'namun', 'masih', 'lebih', 'sangat', 'banget', 'bgt', 'semua',
  'hanya', 'harus', 'mau', 'jadi', 'buat', 'sama', 'oleh', 'dalam', 'atas',
  'seperti', 'kita', 'kami', 'saya', 'aku', 'mereka', 'anda', 'kamu', 'dia',
  'nya', 'pun', 'lah', 'kah', 'sih', 'kok', 'dong', 'nih', 'deh', 'ya', 'yah',
  'mbg', 'makan', 'makanan', 'gratis', 'bergizi', 'program', 'siang', 'pak',
  'bapak', 'ibu', 'orang', 'hari', 'bulan', 'tahun', 'saat', 'para', 'bagi',
  'terhadap', 'secara', 'telah', 'belum', 'jangan', 'kurang', 'banyak', 'baru',
  'terus', 'lagi', 'punya', 'masuk', 'mulai', 'hingga', 'sampai', 'lain',
])

const BADGE_MAP = {
  Positif: {
    badge: 'border-[#CCE8DF] bg-[#EDF8F5] text-[#247666]',
    dot: 'bg-[#2B8A78]',
    bar: 'bg-[#2B8A78]',
  },
  Netral: {
    badge: 'border-[#CBE4F0] bg-[#EEF7FB] text-[#1B365D]',
    dot: 'bg-[#60C1E5]',
    bar: 'bg-[#60C1E5]',
  },
  Negatif: {
    badge: 'border-[#F0CFD5] bg-[#FDF2F4] text-[#B44A58]',
    dot: 'bg-[#C85A68]',
    bar: 'bg-[#C85A68]',
  },
}

function extractTopWords(items, sentimentFilter = '', limit = 6) {
  const counts = new Map()
  for (const item of items) {
    if (sentimentFilter && item.sentimen !== sentimentFilter) continue
    const raw = String(item.teks_bersih || item.teks_asli || '').toLowerCase()
    const tokens = raw.split(/\s+/)
    for (const tok of tokens) {
      const clean = tok.replace(/[^a-z0-9_]/g, '')
      if (clean.length < 3 || STOPWORDS_ID.has(clean)) continue
      counts.set(clean, (counts.get(clean) || 0) + 1)
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }))
}

export default function BatchInsightDashboard({ batchResult, onDownload, onReset }) {
  const [wordTab, setWordTab] = useState('Negatif')
  const [filterSent, setFilterSent] = useState('')
  const [searchQ, setSearchQ] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 8

  const items = batchResult?.items || batchResult?.results || []
  const total = batchResult?.total_predicted ?? batchResult?.total_processed ?? items.length
  const summary = batchResult?.summary || batchResult?.counts || {}

  const posCount = Number(summary.Positif || 0)
  const netCount = Number(summary.Netral || 0)
  const negCount = Number(summary.Negatif || 0)

  const pctPos = total > 0 ? Number(((posCount / total) * 100).toFixed(1)) : 0
  const pctNet = total > 0 ? Number(((netCount / total) * 100).toFixed(1)) : 0
  const pctNeg = total > 0 ? Number(((negCount / total) * 100).toFixed(1)) : 0
  const nss = Number((pctPos - pctNeg).toFixed(1))
  const isNegativeDominant = nss < 0

  const avgConfidence = useMemo(() => {
    if (!items.length) return 0
    const sum = items.reduce((acc, r) => acc + Number(r.confidence_pct || 0), 0)
    return Number((sum / items.length).toFixed(1))
  }, [items])

  const dominantClass = useMemo(() => {
    const arr = [
      { name: 'Negatif', count: negCount, pct: pctNeg },
      { name: 'Positif', count: posCount, pct: pctPos },
      { name: 'Netral', count: netCount, pct: pctNet },
    ]
    return arr.sort((a, b) => b.count - a.count)[0]
  }, [negCount, posCount, netCount, pctNeg, pctPos, pctNet])

  const topWordsByTab = useMemo(
    () => ({
      Negatif: extractTopWords(items, 'Negatif', 6),
      Positif: extractTopWords(items, 'Positif', 6),
      Netral: extractTopWords(items, 'Netral', 6),
    }),
    [items],
  )

  const activeWords = topWordsByTab[wordTab] || []
  const maxWordCount = activeWords.length ? activeWords[0].count : 1

  const filteredItems = useMemo(() => {
    const kw = searchQ.trim().toLowerCase()
    return items.filter((item) => {
      if (filterSent && item.sentimen !== filterSent) return false
      if (kw) {
        const text = String(item.teks_asli ?? item.comment ?? '').toLowerCase()
        if (!text.includes(kw)) return false
      }
      return true
    })
  }, [items, filterSent, searchQ])

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageItems = filteredItems.slice((safePage - 1) * pageSize, safePage * pageSize)

  // Donut SVG math (r = 36, C = 226.19)
  const c = 226.19
  const pPos = (pctPos / 100) * c
  const pNet = (pctNet / 100) * c
  const pNeg = (pctNeg / 100) * c

  // Rekomendasi dinamis dari isi file CSV ini
  const dynamicAdvice = useMemo(() => {
    const topNeg = topWordsByTab.Negatif.slice(0, 3).map((w) => w.word).join(', ')
    const topPos = topWordsByTab.Positif.slice(0, 3).map((w) => w.word).join(', ')
    if (isNegativeDominant) {
      return `Sentimen Negatif mendominasi batch ini (${fmtPct(pctNeg)}, NSS ${nss.toFixed(1)}%). ${
        topNeg ? `Fokus evaluasi pada isu: ${topNeg}.` : 'Tinjau komentar negatif di tabel bawah untuk mitigasi cepat.'
      }`
    }
    if (pctPos > pctNeg && pctPos >= pctNet) {
      return `Respon publik pada batch ini cenderung Positif (${fmtPct(pctPos)}, NSS +${nss.toFixed(1)}%). ${
        topPos ? `Pertahankan aspek yang diapresiasi: ${topPos}.` : 'Pertahankan kualitas layanan yang berjalan.'
      }`
    }
    return `Mayoritas komentar pada batch ini bersifat Netral (${fmtPct(pctNet)}). Siapkan materi informasi atau FAQ untuk menjawab pertanyaan teknis di dalam data ini.`
  }, [isNegativeDominant, pctNeg, pctPos, pctNet, nss, topWordsByTab])

  if (!batchResult || total === 0) return null

  return (
    <section className="space-y-4">
      {/* Main Container */}
      <div className="overflow-hidden rounded-xl border border-[#D4E8F2] bg-white">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6F2F8] bg-[#F8FCFE] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#005A9C]" />
            <h2 className="text-xs font-bold uppercase tracking-wide text-[#1B365D]">
              Insight Hasil Batch
            </h2>
            {batchResult.filename && (
              <span className="rounded-md border border-[#CBE4F0] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#3B5978]">
                {batchResult.filename}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                isNegativeDominant
                  ? 'border-[#F0CFD5] bg-[#FDF2F4] text-[#B44A58]'
                  : 'border-[#CCE8DF] bg-[#EDF8F5] text-[#247666]'
              }`}
            >
              {isNegativeDominant ? `Perlu Mitigasi (${nss.toFixed(1)}%)` : `Kondusif (+${nss.toFixed(1)}%)`}
            </span>
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1 rounded-lg bg-[#005A9C] px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-[#1B365D]"
            >
              <Download className="h-3 w-3" />
              Unduh CSV
            </button>
            <button
              type="button"
              onClick={onReset}
              title="Tutup hasil batch"
              className="inline-flex items-center justify-center rounded-lg border border-[#D4E8F2] bg-white p-1 text-[#5C7D9B] transition-colors hover:bg-[#EEF7FB] hover:text-[#1B365D]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Row 1: 4 Mini KPI Strip */}
        <div className="grid grid-cols-2 gap-3 border-b border-[#E6F2F8] p-4 sm:grid-cols-4 sm:px-5">
          <div className="rounded-lg border border-[#E2F0F7] bg-[#F8FCFE] p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5C7D9B]">Total Baris</div>
            <div className="mt-1 font-mono text-lg font-bold text-[#1B365D] tabular-nums">
              {fmtNumber(total)}
            </div>
          </div>
          <div className="rounded-lg border border-[#E2F0F7] bg-[#F8FCFE] p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5C7D9B]">Net Sentiment</div>
            <div
              className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                isNegativeDominant ? 'text-[#C85A68]' : 'text-[#2B8A78]'
              }`}
            >
              {nss >= 0 ? `+${nss.toFixed(1)}%` : `${nss.toFixed(1)}%`}
            </div>
          </div>
          <div className="rounded-lg border border-[#E2F0F7] bg-[#F8FCFE] p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5C7D9B]">Avg Confidence</div>
            <div className="mt-1 font-mono text-lg font-bold text-[#1B365D] tabular-nums">
              {fmtPct(avgConfidence)}
            </div>
          </div>
          <div className="rounded-lg border border-[#E2F0F7] bg-[#F8FCFE] p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5C7D9B]">Dominan</div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-sm font-bold text-[#1B365D]">{dominantClass.name}</span>
              <span className="font-mono text-xs font-semibold text-[#5C7D9B]">
                ({fmtPct(dominantClass.pct)})
              </span>
            </div>
          </div>
        </div>

        {/* Row 2: Donut + Top Words & Dynamic Recommendation */}
        <div className="grid grid-cols-1 divide-y divide-[#E6F2F8] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left: Donut & Distribution */}
          <div className="p-4 sm:p-5 lg:col-span-5">
            <div className="mb-3 text-[11px] font-bold uppercase tracking-wide text-[#5C7D9B]">
              Komposisi Sentimen Batch
            </div>
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <div className="relative flex shrink-0 items-center justify-center">
                <svg className="h-28 w-28 -rotate-90 transform" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="36" fill="transparent" stroke="#EAF4FA" strokeWidth="10" />
                  <circle
                    cx="50" cy="50" r="36" fill="transparent"
                    stroke="#2B8A78" strokeWidth="10"
                    strokeDasharray={`${pPos} ${c - pPos}`} strokeDashoffset="0"
                  />
                  <circle
                    cx="50" cy="50" r="36" fill="transparent"
                    stroke="#60C1E5" strokeWidth="10"
                    strokeDasharray={`${pNet} ${c - pNet}`} strokeDashoffset={`-${pPos}`}
                  />
                  <circle
                    cx="50" cy="50" r="36" fill="transparent"
                    stroke="#C85A68" strokeWidth="10"
                    strokeDasharray={`${pNeg} ${c - pNeg}`} strokeDashoffset={`-${pPos + pNet}`}
                  />
                </svg>
                <div className="absolute text-center">
                  <div className="font-mono text-sm font-bold text-[#1B365D]">{fmtPct(dominantClass.pct)}</div>
                  <div className="text-[9px] font-semibold uppercase text-[#5C7D9B]">{dominantClass.name}</div>
                </div>
              </div>

              <div className="w-full flex-1 space-y-2">
                {[
                  { label: 'Positif', count: posCount, pct: pctPos, style: 'bg-[#EDF8F5] border-[#CCE8DF]', dot: 'bg-[#2B8A78]' },
                  { label: 'Netral', count: netCount, pct: pctNet, style: 'bg-[#EEF7FB] border-[#CBE4F0]', dot: 'bg-[#60C1E5]' },
                  { label: 'Negatif', count: negCount, pct: pctNeg, style: 'bg-[#FDF2F4] border-[#F0CFD5]', dot: 'bg-[#C85A68]' },
                ].map((r) => (
                  <div
                    key={r.label}
                    className={`flex items-center justify-between rounded-lg border px-3 py-1.5 text-xs ${r.style}`}
                  >
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B365D]">
                      <span className={`h-2 w-2 rounded-full ${r.dot}`} />
                      {r.label}
                    </span>
                    <span className="font-mono font-bold text-[#1B365D]">
                      {fmtNumber(r.count)}{' '}
                      <span className="text-[10px] font-normal text-[#5C7D9B]">({r.pct}%)</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Keywords & Auto Recommendation */}
          <div className="flex flex-col justify-between gap-4 p-4 sm:p-5 lg:col-span-7">
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-[#5C7D9B]">
                  Kata Dominan pada File Ini
                </span>
                <div className="inline-flex rounded-lg border border-[#D4E8F2] bg-[#EEF7FB] p-0.5">
                  {['Negatif', 'Positif', 'Netral'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setWordTab(s)}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                        wordTab === s ? 'bg-white text-[#1B365D]' : 'text-[#5C7D9B] hover:text-[#1B365D]'
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${BADGE_MAP[s].dot}`} />
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {activeWords.length === 0 ? (
                <p className="py-3 text-xs text-[#6B859E]">Belum cukup kata dominan pada kelas {wordTab}.</p>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {activeWords.map((w) => {
                    const pct = Math.round((w.count / maxWordCount) * 100)
                    return (
                      <div key={w.word} className="flex items-center gap-2 text-xs">
                        <span className="w-24 truncate font-medium text-[#1B365D]">{w.word}</span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EAF4FA]">
                          <div
                            className={`h-full rounded-full ${BADGE_MAP[wordTab].bar}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-6 text-right font-mono text-[11px] font-semibold text-[#5C7D9B]">
                          {w.count}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="flex items-start gap-2.5 rounded-lg border border-[#CBE4F0] bg-[#F4F9FC] p-3 text-xs">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#005A9C]" />
              <div className="leading-relaxed text-[#3B5978]">
                <span className="font-bold text-[#1B365D]">Rekomendasi Batch: </span>
                {dynamicAdvice}
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Interactive Preview Table */}
        <div className="border-t border-[#E6F2F8]">
          <div className="flex flex-col gap-2 border-b border-[#E6F2F8] bg-[#F8FCFE] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: '', label: `Semua (${fmtNumber(total)})` },
                { key: 'Positif', label: `Positif (${fmtNumber(posCount)})` },
                { key: 'Netral', label: `Netral (${fmtNumber(netCount)})` },
                { key: 'Negatif', label: `Negatif (${fmtNumber(negCount)})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setFilterSent(tab.key)
                    setPage(1)
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    filterSent === tab.key
                      ? 'bg-[#005A9C] text-white'
                      : 'border border-[#D4E8F2] bg-white text-[#4B6B8A] hover:bg-[#EEF7FB]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#6B859E]" />
              <input
                type="search"
                value={searchQ}
                onChange={(e) => {
                  setSearchQ(e.target.value)
                  setPage(1)
                }}
                placeholder="Cari di hasil batch..."
                className="w-full rounded-lg border border-[#D4E8F2] bg-white py-1 pr-2.5 pl-8 text-xs text-[#1B365D] placeholder:text-[#7E98B0] outline-none focus:border-[#005A9C]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E6F2F8] bg-[#F8FCFE] text-[10px] font-bold uppercase tracking-wider text-[#5C7D9B]">
                <tr>
                  <th className="w-10 px-4 py-2.5 text-center">#</th>
                  <th className="px-4 py-2.5">Komentar</th>
                  <th className="w-28 px-4 py-2.5">Sentimen</th>
                  <th className="w-24 px-4 py-2.5 text-right">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6F2F8]">
                {pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-6 text-center text-[#6B859E]">
                      Tidak ada baris yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  pageItems.map((row, idx) => {
                    const badge = BADGE_MAP[row.sentimen] || BADGE_MAP.Netral
                    const rowNum = (safePage - 1) * pageSize + idx + 1
                    return (
                      <tr key={rowNum} className="hover:bg-[#F4F9FC]">
                        <td className="px-4 py-2.5 text-center font-mono text-[11px] text-[#6B859E]">
                          {rowNum}
                        </td>
                        <td className="px-4 py-2.5 leading-relaxed text-[#3B5978]">
                          {row.teks_asli ?? row.comment}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.badge}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                            {row.sentimen}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right font-mono font-medium text-[#1B365D] tabular-nums">
                          {fmtPct(row.confidence_pct)}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#E6F2F8] px-5 py-2.5 text-[11px] text-[#5C7D9B]">
              <span className="tabular-nums">
                Hal <b className="text-[#1B365D]">{safePage}</b> /{' '}
                <b className="text-[#1B365D]">{totalPages}</b> ({fmtNumber(filteredItems.length)} baris)
              </span>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-[#D4E8F2] bg-white px-2 py-1 text-xs font-semibold text-[#3B5978] hover:bg-[#EEF7FB] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3 w-3" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-[#D4E8F2] bg-white px-2 py-1 text-xs font-semibold text-[#3B5978] hover:bg-[#EEF7FB] disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
