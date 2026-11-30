import { useEffect, useState } from 'react'
import { Search, Download, ChevronLeft, ChevronRight, ThumbsUp, MessageSquareText } from 'lucide-react'
import { api, fmtNumber, fmtPct } from '../api'

const BADGE_MAP = {
  Positif: {
    badge: 'border-[#CCE8DF] bg-[#EDF8F5] text-[#247666]',
    dot: 'bg-[#2B8A78]',
  },
  Netral: {
    badge: 'border-[#CBE4F0] bg-[#EEF7FB] text-[#1B365D]',
    dot: 'bg-[#60C1E5]',
  },
  Negatif: {
    badge: 'border-[#F0CFD5] bg-[#FDF2F4] text-[#B44A58]',
    dot: 'bg-[#C85A68]',
  },
}

export default function CommentsTable({ days, initialFilter = null }) {
  const [q, setQ] = useState(initialFilter?.q || '')
  const [sentiment, setSentiment] = useState(initialFilter?.sentiment || '')
  const [sort, setSort] = useState(initialFilter?.sort || 'd')
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ total: 0, page: 1, total_pages: 1, items: [] })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!initialFilter) return
    setQ(initialFilter.q ?? '')
    setSentiment(initialFilter.sentiment ?? '')
    if (initialFilter.sort) setSort(initialFilter.sort)
    setPage(1)
  }, [initialFilter?.nonce])

  useEffect(() => {
    setPage(1)
  }, [days, q, sentiment, sort])

  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await api.getComments({ q, sentiment, sort, days, page, pageSize: 10 })
        if (!cancelled) setData(res)
      } catch {
        if (!cancelled) setData({ total: 0, page: 1, total_pages: 1, items: [] })
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 200)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [q, sentiment, sort, days, page])

  function exportPageCsv() {
    if (!data.items.length) return
    const header = 'author,comment_asli,sentimen,confidence_pct,published_at,likes\n'
    const rows = data.items
      .map(
        (r) =>
          `"${String(r.author || '').replace(/"/g, '""')}","${String(r.comment_asli || '').replace(/"/g, '""')}",${r.sentimen},${r.confidence_pct},"${r.published_at || ''}",${r.likes || 0}`,
      )
      .join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `komentar_mbg_halaman_${data.page}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="overflow-hidden rounded-xl border border-[#D4E8F2] bg-white">
      <div className="flex flex-col gap-3 border-b border-[#E6F2F8] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <MessageSquareText className="h-4 w-4 text-[#005A9C]" />
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#1B365D]">
            Arsip Komentar
          </h2>
        </div>

        <button
          type="button"
          onClick={exportPageCsv}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#D4E8F2] bg-white px-3 py-1.5 text-xs font-semibold text-[#3B5978] transition-colors hover:bg-[#EEF7FB] sm:self-auto"
        >
          <Download className="h-3.5 w-3.5 text-[#005A9C]" />
          Ekspor CSV
        </button>
      </div>

      <div className="flex flex-col items-stretch gap-2 border-b border-[#E6F2F8] bg-[#F4F9FC] px-4 py-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:px-5">
        <div className="relative min-w-44 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6B859E]" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari kata kunci..."
            className="w-full rounded-lg border border-[#D4E8F2] bg-white py-1.5 pr-3 pl-8 text-xs text-[#1B365D] placeholder:text-[#7E98B0] outline-none transition focus:border-[#005A9C]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-2">
          <select
            value={sentiment}
            onChange={(e) => setSentiment(e.target.value)}
            className="rounded-lg border border-[#D4E8F2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1B365D] outline-none transition focus:border-[#005A9C]"
          >
            <option value="">Semua Sentimen</option>
            <option value="Positif">Positif</option>
            <option value="Netral">Netral</option>
            <option value="Negatif">Negatif</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-lg border border-[#D4E8F2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1B365D] outline-none transition focus:border-[#005A9C]"
          >
            <option value="d">Terbaru</option>
            <option value="l">Likes</option>
            <option value="c">Confidence</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E6F2F8] bg-[#F8FCFE] text-[10px] font-bold uppercase tracking-wider text-[#5C7D9B]">
            <tr>
              <th className="px-5 py-3">Penulis</th>
              <th className="px-4 py-3">Komentar</th>
              <th className="px-4 py-3">Sentimen</th>
              <th className="px-4 py-3 text-right">Confidence</th>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-5 py-3 text-right">Likes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6F2F8]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-[#6B859E]">
                  Memuat komentar...
                </td>
              </tr>
            ) : data.items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-[#6B859E]">
                  Tidak ada komentar yang cocok.
                </td>
              </tr>
            ) : (
              data.items.map((row) => {
                const badge = BADGE_MAP[row.sentimen] || BADGE_MAP.Netral
                return (
                  <tr key={row.id} className="transition-colors hover:bg-[#F4F9FC]">
                    <td className="whitespace-nowrap px-5 py-3 font-semibold text-[#1B365D]">
                      {row.author || '@anonim'}
                    </td>
                    <td className="max-w-xl px-4 py-3 leading-relaxed text-[#3B5978]">
                      {row.comment_asli}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                        {row.sentimen}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-medium text-[#3B5978] tabular-nums">
                      {fmtPct(row.confidence_pct)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[#6B859E] tabular-nums">
                      {row.published_at ? row.published_at.slice(0, 10) : '-'}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right font-mono font-medium text-[#1B365D] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <ThumbsUp className="h-3 w-3 text-[#6B859E]" />
                        {fmtNumber(row.likes)}
                      </span>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6F2F8] bg-white px-5 py-3 text-xs text-[#5C7D9B]">
        <span className="text-[11px] tabular-nums">
          Hal <b className="font-semibold text-[#1B365D]">{data.page}</b> /{' '}
          <b className="font-semibold text-[#1B365D]">{fmtNumber(data.total_pages)}</b> ({fmtNumber(data.total)})
        </span>
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-md border border-[#D4E8F2] bg-white px-2.5 py-1 text-xs font-semibold text-[#3B5978] hover:bg-[#EEF7FB] disabled:opacity-40"
          >
            <ChevronLeft className="h-3 w-3" />
            Prev
          </button>
          <button
            type="button"
            disabled={page >= data.total_pages}
            onClick={() => setPage((p) => p + 1)}
            className="inline-flex items-center gap-1 rounded-md border border-[#D4E8F2] bg-white px-2.5 py-1 text-xs font-semibold text-[#3B5978] hover:bg-[#EEF7FB] disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </section>
  )
}
