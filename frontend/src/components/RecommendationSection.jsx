import {
  Lightbulb,
  ShieldAlert,
  MessageCircleQuestion,
  ThumbsUp,
  Activity,
  ArrowRight,
  ExternalLink,
} from 'lucide-react'
import { fmtNumber, fmtPct } from '../api'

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

export default function RecommendationSection({
  summary,
  trend = [],
  days = 0,
  onExploreTopic,
}) {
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
      chipLabel: 'Telusuri tema keluhan:',
      chipStyle: 'bg-rose-50 text-rose-700 border-rose-200/80 hover:bg-rose-100 hover:border-rose-300',
      topics: [
        { label: 'Keamanan Pangan & Keracunan', filter: { sentiment: 'Negatif', q: 'keracunan', sort: 'l' } },
        { label: 'Anggaran & Risiko Korupsi', filter: { sentiment: 'Negatif', q: 'korupsi', sort: 'l' } },
        { label: 'Kualitas & Makanan Basi', filter: { sentiment: 'Negatif', q: 'basi', sort: 'l' } },
        { label: 'Prioritas Gaji Guru', filter: { sentiment: 'Negatif', q: 'guru', sort: 'l' } },
      ],
    },
    {
      id: 'education',
      icon: MessageCircleQuestion,
      priority: pctNet >= 20 ? 'Prioritas Menengah' : 'Edukasi Berkala',
      priorityStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      iconBg: 'bg-indigo-50 text-indigo-600',
      stakeholder: 'Tim Humas & Komunikasi Publik',
      title: 'Susun FAQ & Sosialisasi Teknis dari Kelas Netral',
      finding: `Sebanyak ${fmtPct(pctNet)} (${fmtNumber(counts.Netral)} komentar) bersentimen Netral — banyak memuat pertanyaan jadwal, sasaran sekolah, dan kejelasan informasi teknis.`,
      action: 'Rangkum pertanyaan yang paling sering muncul menjadi infografis & FAQ resmi untuk disebarkan ke sekolah dan media sosial.',
      chipLabel: 'Telusuri tema pertanyaan:',
      chipStyle: 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200/80 hover:border-slate-300',
      topics: [
        { label: 'Jadwal & Penyaluran', filter: { sentiment: 'Netral', q: 'jadwal', sort: 'd' } },
        { label: 'Sasaran Sekolah & Siswa', filter: { sentiment: 'Netral', q: 'sekolah', sort: 'd' } },
        { label: 'Menu & Standar Gizi', filter: { sentiment: 'Netral', q: 'menu', sort: 'd' } },
        { label: 'Mekanisme Anggaran', filter: { sentiment: 'Netral', q: 'anggaran', sort: 'd' } },
      ],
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
      chipLabel: 'Telusuri tema apresiasi:',
      chipStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100 hover:border-emerald-300',
      topics: [
        { label: 'Gizi & Kesehatan Anak', filter: { sentiment: 'Positif', q: 'gizi', sort: 'l' } },
        { label: 'Bantu Ekonomi Keluarga', filter: { sentiment: 'Positif', q: 'bantu', sort: 'l' } },
        { label: 'Pencegahan Stunting', filter: { sentiment: 'Positif', q: 'stunting', sort: 'l' } },
        { label: 'Dukungan UMKM Lokal', filter: { sentiment: 'Positif', q: 'umkm', sort: 'l' } },
      ],
    },
    {
      id: 'channel',
      icon: Activity,
      priority: 'Strategi Kanal & Tren',
      priorityStyle: 'bg-sky-50 text-sky-700 border-sky-200',
      iconBg: 'bg-sky-50 text-sky-600',
      stakeholder: 'Tim Monitoring Media Sosial',
      title: `Prioritaskan Respon Cepat di ${dominantPlatform}`,
      finding: `${dominantPlatform} menyumbang ${fmtPct(dominantPlatformPct)} dari total percakapan publik (YouTube ${fmtPct(ytPct)} · Twitter/X ${fmtPct(twPct)})${
        peakNegDay && Number(peakNegDay.Negatif || 0) > 0
          ? `, dengan puncak keluhan harian pada ${formatShortDate(peakNegDay.date)} (${fmtNumber(peakNegDay.Negatif)} komentar negatif)`
          : ''
      }${
        hasLiveLikes
          ? `. Rata-rata interaksi tertinggi ada pada sentimen ${topLikesEntry[0]} (${Number(topLikesEntry[1]).toFixed(1)} likes)`
          : ''
      }.`,
      action: `Fokuskan tim respon cepat pada kolom komentar ${dominantPlatform} dan tanggapi lebih dulu keluhan dengan jumlah Likes terbanyak agar tidak memicu eskalasi.`,
      chipLabel: 'Akses cepat arsip viral:',
      chipStyle: 'bg-sky-50 text-sky-700 border-sky-200/80 hover:bg-sky-100 hover:border-sky-300',
      topics: [
        { label: 'Keluhan Paling Viral (Likes)', filter: { sentiment: 'Negatif', q: '', sort: 'l' } },
        { label: 'Apresiasi Paling Viral (Likes)', filter: { sentiment: 'Positif', q: '', sort: 'l' } },
      ],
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

              {/* Clickable Topic Chips */}
              {rec.topics?.length > 0 && (
                <div className="mt-3 border-t border-slate-200/60 pt-2.5">
                  <div className="mb-1.5 text-[10px] font-medium text-slate-400">{rec.chipLabel}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {rec.topics.map((topic) => (
                      <button
                        key={topic.label}
                        type="button"
                        onClick={() => onExploreTopic?.(topic.filter)}
                        title={`Klik untuk melihat komentar asli terkait "${topic.label}" di Arsip Komentar`}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer ${rec.chipStyle}`}
                      >
                        <span>{topic.label}</span>
                        <ExternalLink className="h-2.5 w-2.5 opacity-65" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
