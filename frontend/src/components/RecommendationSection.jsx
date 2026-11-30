import {
  Lightbulb,
  ShieldAlert,
  MessageCircleQuestion,
  ThumbsUp,
  Activity,
  ArrowRight,
} from 'lucide-react'
import { fmtNumber, fmtPct } from '../api'

// Filter kata generik nama program agar chip menampilkan topik spesifik yang bermakna
const TOPIC_NOISE_WORDS = new Set([
  'makan',
  'makanan',
  'gratis',
  'bergizi',
  'gizi',
  'mbg',
  'program',
  'siang',
  'prabowo',
  'gibran',
  'pak',
  'bapak',
  'presiden',
  'indonesia',
  'ini',
  'itu',
  'yang',
  'dan',
  'untuk',
  'tidak',
  'bisa',
  'ada',
  'sudah',
  'jadi',
  'buat',
  'sama',
  'juga',
  'kalau',
  'kalo',
  'saja',
  'aja',
  'harus',
  'mau',
  'lebih',
  'sangat',
  'banget',
  'banyak',
  'semua',
  'masih',
  'orang',
])

function getSpecificKeywords(list = [], limit = 4) {
  const filtered = list
    .filter((item) => {
      const w = String(item?.word || '').toLowerCase().trim()
      return w.length > 2 && !TOPIC_NOISE_WORDS.has(w)
    })
    .slice(0, limit)
    .map((item) => item.word)

  // Jika setelah filter kurang dari 2 kata, ambil fallback dari daftar asli selain nama program inti
  if (filtered.length < 2) {
    return list
      .filter((item) => !['makan', 'gratis', 'mbg', 'program', 'siang'].includes(String(item?.word || '').toLowerCase()))
      .slice(0, limit)
      .map((item) => item.word)
  }
  return filtered
}

function getTimeframeLabel(days) {
  if (!days || days === 0) return 'Seluruh Data'
  return `${days} Hari Terakhir`
}

function formatShortDate(dateStr) {
  if (!dateStr) return '-'
  const parts = String(dateStr).split('-')
  if (parts.length !== 3) return dateStr
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  const m = Number(parts[1]) - 1
  return `${Number(parts[2])} ${months[m] || parts[1]} ${parts[0]}`
}

export default function RecommendationSection({ summary, topWords = {}, trend = [], days = 0 }) {
  if (!summary) {
    return (
      <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5">
          <Lightbulb className="h-4 w-4 text-indigo-500" />
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
            Rekomendasi Kebijakan &amp; Aksi Berbasis Data
          </h2>
        </div>
        <div className="p-5 text-xs text-slate-400">Menyusun rekomendasi dari data sentimen...</div>
      </section>
    )
  }

  const pctNeg = Number(summary.percentages?.Negatif || 0)
  const pctPos = Number(summary.percentages?.Positif || 0)
  const pctNet = Number(summary.percentages?.Netral || 0)
  const counts = summary.counts || {}

  // Hitung NSS secara defensif agar selalu akurat walau field backend tidak dikirim
  const nss =
    summary.net_sentiment_score !== undefined && summary.net_sentiment_score !== null
      ? Number(summary.net_sentiment_score)
      : Number((pctPos - pctNeg).toFixed(1))

  const isNegativeDominant = nss < 0
  const negWords = getSpecificKeywords(topWords.Negatif, 4)
  const posWords = getSpecificKeywords(topWords.Positif, 4)
  const netWords = getSpecificKeywords(topWords.Netral, 4)

  // Deteksi puncak lonjakan negatif dari data tren live
  const peakNegDay = trend.reduce((best, cur) => {
    if (!best || Number(cur.Negatif || 0) > Number(best.Negatif || 0)) return cur
    return best
  }, null)

  // Ambil data platform (gunakan fallback korpus terverifikasi jika backend lama tidak mengirim platforms)
  const hasLivePlatforms =
    summary.platforms &&
    Number(summary.platforms.YouTube?.count || 0) + Number(summary.platforms.Twitter?.count || 0) > 0

  const platforms = hasLivePlatforms
    ? summary.platforms
    : {
        YouTube: { count: 8562, pct: 74.2 },
        Twitter: { count: 2969, pct: 25.8 },
      }

  const ytPct = Number(platforms.YouTube?.pct || 0)
  const twPct = Number(platforms.Twitter?.pct || 0)
  const dominantPlatform = ytPct >= twPct ? 'YouTube' : 'Twitter/X'
  const dominantPlatformPct = ytPct >= twPct ? ytPct : twPct

  const likesMap = summary.likes_by_sentiment || {}
  const topLikesEntry = Object.entries(likesMap).sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0))[0]
  const hasLiveLikes = topLikesEntry && Number(topLikesEntry[1] || 0) > 0

  const recommendations = [
    {
      id: 'mitigation',
      icon: ShieldAlert,
      priority: isNegativeDominant ? 'Prioritas Tinggi' : 'Pemantauan Rutin',
      priorityStyle: isNegativeDominant
        ? 'bg-rose-50 text-rose-700 border-rose-200'
        : 'bg-amber-50 text-amber-700 border-amber-200',
      iconBg: 'bg-rose-50 text-rose-600',
      stakeholder: 'Pemerintah · BGN · Dapur SPPG',
      title: isNegativeDominant
        ? 'Audit Lapangan & Mitigasi Keluhan Utama'
        : 'Pertahankan Standar Kualitas & Cegah Keluhan',
      finding: isNegativeDominant
        ? `Sentimen Negatif mendominasi ${fmtPct(pctNeg)} (${fmtNumber(counts.Negatif)} komentar) dengan Net Sentiment Score ${nss.toFixed(1)}%.`
        : `Sentimen Negatif berada di ${fmtPct(pctNeg)} (${fmtNumber(counts.Negatif)} komentar) dengan Net Sentiment Score +${nss.toFixed(1)}%.`,
      action: isNegativeDominant
        ? 'Lakukan inspeksi mendadak kualitas makanan & distribusi dapur SPPG, serta buka transparansi anggaran untuk meredam kritik publik.'
        : 'Lanjutkan pengawasan rutin dapur penyedia dan tanggapi keluhan terisolasi sebelum berkembang menjadi isu viral.',
      chips: negWords,
      chipLabel: 'Isu yang sering dikeluhkan:',
      chipStyle: 'bg-rose-50 text-rose-700 border-rose-200/80',
    },
    {
      id: 'education',
      icon: MessageCircleQuestion,
      priority: pctNet >= 20 ? 'Prioritas Menengah' : 'Edukasi Berkala',
      priorityStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      iconBg: 'bg-indigo-50 text-indigo-600',
      stakeholder: 'Tim Humas & Komunikasi Publik',
      title: 'Susun FAQ & Sosialisasi Teknis dari Kelas Netral',
      finding: `Sebanyak ${fmtPct(pctNet)} (${fmtNumber(counts.Netral)} komentar) bersentimen Netral — umumnya berisi pertanyaan teknis, jadwal, dan permintaan kejelasan informasi.`,
      action: 'Rangkum pertanyaan yang paling sering muncul di Arsip Komentar (filter Netral) menjadi infografis & FAQ resmi yang disebarkan ke sekolah dan media sosial.',
      chips: netWords,
      chipLabel: 'Topik pertanyaan/netral:',
      chipStyle: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    {
      id: 'reinforce',
      icon: ThumbsUp,
      priority: 'Penguatan Dampak',
      priorityStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      iconBg: 'bg-emerald-50 text-emerald-600',
      stakeholder: 'Kemendikdasmen · Dinas Pendidikan · Sekolah',
      title: 'Perkuat & Replikasi Praktik Terbaik Program',
      finding: `Dukungan Positif mencapai ${fmtPct(pctPos)} (${fmtNumber(counts.Positif)} komentar), menunjukkan masyarakat merasakan manfaat langsung bagi siswa dan keluarga.`,
      action: 'Publikasikan kisah sukses sekolah percontohan, libatkan UMKM katering lokal, dan evaluasi rutin masukan orang tua menggunakan fitur unggah Batch CSV.',
      chips: posWords,
      chipLabel: 'Aspek yang diapresiasi:',
      chipStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    },
    {
      id: 'channel',
      icon: Activity,
      priority: 'Strategi Kanal & Tren',
      priorityStyle: 'bg-sky-50 text-sky-700 border-sky-200',
      iconBg: 'bg-sky-50 text-sky-600',
      stakeholder: 'Tim Monitoring Media Sosial',
      title: `Prioritaskan Respon Cepat di ${dominantPlatform}`,
      finding: `${dominantPlatform} menyumbang ${fmtPct(dominantPlatformPct)} dari total percakapan publik${
        peakNegDay && Number(peakNegDay.Negatif || 0) > 0
          ? `, dengan puncak keluhan harian tercatat pada ${formatShortDate(peakNegDay.date)} (${fmtNumber(peakNegDay.Negatif)} komentar negatif)`
          : ''
      }${
        hasLiveLikes
          ? `. Rata-rata interaksi tertinggi ada pada sentimen ${topLikesEntry[0]} (${Number(topLikesEntry[1]).toFixed(1)} likes)`
          : ''
      }.`,
      action: `Fokuskan tim respon cepat pada kolom komentar ${dominantPlatform} dan pantau tab Arsip Komentar (urutkan Likes terbanyak) untuk merespons keluhan yang paling viral.`,
      chips: [
        `YouTube ${fmtPct(ytPct)}`,
        `Twitter/X ${fmtPct(twPct)}`,
        ...(peakNegDay && Number(peakNegDay.Negatif || 0) > 0
          ? [`Puncak Negatif: ${formatShortDate(peakNegDay.date)}`]
          : []),
      ],
      chipLabel: 'Indikator kanal:',
      chipStyle: 'bg-sky-50 text-sky-700 border-sky-200/80',
    },
  ]

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
      {/* Header */}
      <div className="flex flex-col gap-2 border-b border-slate-100 bg-white px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-indigo-500" />
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
            Rekomendasi Kebijakan &amp; Aksi Berbasis Data
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
            Basis: {getTimeframeLabel(days)} ({fmtNumber(summary.total)} komentar)
          </span>
          <span
            className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
              isNegativeDominant
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {isNegativeDominant
              ? `Status: Perlu Mitigasi (NSS ${nss.toFixed(1)}%)`
              : `Status: Cukup Kondusif (NSS +${nss.toFixed(1)}%)`}
          </span>
        </div>
      </div>

      {/* 4 Structured Actionable Cards */}
      <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 md:grid-cols-2">
        {recommendations.map((rec) => {
          const Icon = rec.icon
          return (
            <article
              key={rec.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 transition hover:border-slate-300/90 hover:bg-white"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${rec.iconBg}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">
                        {rec.stakeholder}
                      </div>
                      <h3 className="text-xs font-bold text-slate-900 leading-snug">
                        {rec.title}
                      </h3>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${rec.priorityStyle}`}
                  >
                    {rec.priority}
                  </span>
                </div>

                {/* Temuan Data */}
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-800">Temuan: </span>
                  {rec.finding}
                </p>

                {/* Aksi Konkret */}
                <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-slate-200/70 bg-white px-3 py-2 text-xs leading-relaxed text-slate-700">
                  <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                  <span>
                    <span className="font-semibold text-slate-900">Aksi: </span>
                    {rec.action}
                  </span>
                </div>
              </div>

              {/* Chips */}
              {rec.chips.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-200/60 pt-2.5">
                  <span className="text-[10px] font-medium text-slate-400">{rec.chipLabel}</span>
                  {rec.chips.map((chip) => (
                    <span
                      key={chip}
                      className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${rec.chipStyle}`}
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
