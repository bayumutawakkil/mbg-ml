import { Lightbulb, ShieldAlert, MessageCircleQuestion, ThumbsUp, Radio } from 'lucide-react'
import { fmtNumber, fmtPct } from '../api'

function getTopKeywords(list = [], limit = 4) {
  return list
    .filter((item) => item?.word && item.word.length > 2)
    .slice(0, limit)
    .map((item) => item.word)
}

function getTimeframeLabel(days) {
  if (!days || days === 0) return 'Seluruh Data'
  return `${days} Hari Terakhir`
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
        <div className="p-5 text-xs text-slate-400">Memuat analisis rekomendasi...</div>
      </section>
    )
  }

  const pctNeg = Number(summary.percentages?.Negatif || 0)
  const pctPos = Number(summary.percentages?.Positif || 0)
  const pctNet = Number(summary.percentages?.Netral || 0)
  const nss = Number(summary.net_sentiment_score || 0)
  const counts = summary.counts || {}

  const negWords = getTopKeywords(topWords.Negatif, 4)
  const posWords = getTopKeywords(topWords.Positif, 4)
  const netWords = getTopKeywords(topWords.Netral, 4)

  // Cek lonjakan negatif pada titik tren terbaru
  const latestPoint = trend.length ? trend[trend.length - 1] : null
  const negDominantLatest =
    latestPoint && Number(latestPoint.Negatif || 0) > Number(latestPoint.Positif || 0)

  // Analisis platform & interaksi (likes)
  const ytCount = Number(summary.platforms?.YouTube?.count || 0)
  const ytPct = Number(summary.platforms?.YouTube?.pct || 0)
  const twCount = Number(summary.platforms?.Twitter?.count || 0)
  const twPct = Number(summary.platforms?.Twitter?.pct || 0)
  const dominantPlatform = ytCount >= twCount ? 'YouTube' : 'Twitter/X'
  const dominantPlatformPct = ytCount >= twCount ? ytPct : twPct

  const likesMap = summary.likes_by_sentiment || {}
  const topLikesEntry = Object.entries(likesMap).sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0))[0]
  const topLikesSentiment = topLikesEntry ? topLikesEntry[0] : 'Negatif'
  const topLikesVal = topLikesEntry ? Number(topLikesEntry[1] || 0) : 0

  const isNegativeDominant = nss < 0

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
        : 'Jaga Standar Kualitas & Cegah Lonjakan Keluhan',
      description: isNegativeDominant
        ? `Sentimen Negatif mendominasi sebesar ${fmtPct(pctNeg)} (${fmtNumber(counts.Negatif)} komentar, NSS ${nss > 0 ? '+' : ''}${nss.toFixed(1)}%). Prioritaskan evaluasi kualitas makanan, keamanan pangan, dan transparansi anggaran${negDominantLatest ? ', terutama karena tren terbaru masih didominasi komentar kritis' : ''}.`
        : `Sentimen Negatif berada di ${fmtPct(pctNeg)} (${fmtNumber(counts.Negatif)} komentar). Pertahankan inspeksi berkala dapur penyedia agar keluhan lapangan tidak membesar.`,
      chips: negWords,
      chipLabel: 'Topik keluhan:',
      chipStyle: 'bg-rose-50/80 text-rose-700 border-rose-200/70',
    },
    {
      id: 'education',
      icon: MessageCircleQuestion,
      priority: pctNet >= 20 ? 'Prioritas Menengah' : 'Edukasi Berkala',
      priorityStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      iconBg: 'bg-indigo-50 text-indigo-600',
      stakeholder: 'Tim Humas & Komunikasi Publik',
      title: 'Susun FAQ & Sosialisasi Teknis dari Kelas Netral',
      description: `Terdapat ${fmtPct(pctNet)} (${fmtNumber(counts.Netral)} komentar) bersentimen Netral yang banyak memuat pertanyaan jadwal, sasaran sekolah, dan mekanisme pelaksanaan. Ubah topik paling sering ditanyakan menjadi materi FAQ resmi yang mudah dipahami warga.`,
      chips: netWords,
      chipLabel: 'Kata kunci netral:',
      chipStyle: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    {
      id: 'reinforce',
      icon: ThumbsUp,
      priority: 'Penguatan Dampak',
      priorityStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      iconBg: 'bg-emerald-50 text-emerald-600',
      stakeholder: 'Kemendikdasmen · Dinas Pendidikan · Sekolah',
      title: 'Pertahankan & Perluas Aspek yang Diapresiasi Publik',
      description: `Dukungan Positif mencapai ${fmtPct(pctPos)} (${fmtNumber(counts.Positif)} komentar). Publik mengapresiasi manfaat gizi anak dan bantuan bagi keluarga—dokumentasikan praktik terbaik dari sekolah percontohan dan evaluasi rutin survei orang tua via fitur Batch CSV.`,
      chips: posWords,
      chipLabel: 'Apresiasi utama:',
      chipStyle: 'bg-emerald-50/80 text-emerald-700 border-emerald-200/70',
    },
    {
      id: 'channel',
      icon: Radio,
      priority: 'Strategi Kanal',
      priorityStyle: 'bg-sky-50 text-sky-700 border-sky-200',
      iconBg: 'bg-sky-50 text-sky-600',
      stakeholder: 'Tim Monitoring Media Sosial',
      title: `Fokus Respon Cepat di ${dominantPlatform} & Pantau Konten Viral`,
      description: `Sebagian besar percakapan berasal dari ${dominantPlatform} (${fmtPct(dominantPlatformPct)}). Interaksi rata-rata tertinggi berada pada komentar ${topLikesSentiment} (${topLikesVal.toFixed(1)} likes/komentar), sehingga klarifikasi resmi sebaiknya difokuskan pada kanal dan isu dengan interaksi tinggi tersebut.`,
      chips: [
        `YouTube ${fmtPct(ytPct)}`,
        `Twitter/X ${fmtPct(twPct)}`,
        `Top Likes: ${topLikesSentiment}`,
      ],
      chipLabel: 'Ringkasan kanal:',
      chipStyle: 'bg-sky-50/80 text-sky-700 border-sky-200/70',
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
            {isNegativeDominant ? 'Status: Perlu Mitigasi' : 'Status: Cukup Kondusif'}
          </span>
        </div>
      </div>

      {/* 4 Actionable Cards */}
      <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 md:grid-cols-2">
        {recommendations.map((rec) => {
          const Icon = rec.icon
          return (
            <article
              key={rec.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 transition hover:border-slate-300/90 hover:bg-white"
            >
              <div>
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

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                  {rec.description}
                </p>
              </div>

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
