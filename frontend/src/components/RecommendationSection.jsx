import {
  Lightbulb,
  ShieldAlert,
  MessageCircleQuestion,
  ThumbsUp,
  Activity,
  ExternalLink,
} from 'lucide-react'
import { fmtNumber, fmtPct } from '../api'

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
  onExploreTopic,
}) {
  if (!summary) return null

  const pctNeg = Number(summary.percentages?.Negatif || 0)
  const pctPos = Number(summary.percentages?.Positif || 0)
  const pctNet = Number(summary.percentages?.Netral || 0)
  const counts = summary.counts || {}

  const nss =
    summary.net_sentiment_score !== undefined && summary.net_sentiment_score !== null
      ? Number(summary.net_sentiment_score)
      : Number((pctPos - pctNeg).toFixed(1))

  const isNegativeDominant = nss < 0

  const peakNegDay = trend.reduce((best, cur) => {
    if (!best || Number(cur.Negatif || 0) > Number(best.Negatif || 0)) return cur
    return best
  }, null)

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

  const recommendations = [
    {
      id: 'mitigation',
      icon: ShieldAlert,
      priority: isNegativeDominant ? 'Prioritas Tinggi' : 'Pantau Rutin',
      priorityStyle: isNegativeDominant
        ? 'bg-[#FDF2F4] text-[#B44A58] border-[#F0CFD5]'
        : 'bg-[#EEF7FB] text-[#005A9C] border-[#CBE4F0]',
      iconBg: 'bg-[#FDF2F4] text-[#C85A68]',
      stakeholder: 'BGN · Dapur SPPG',
      title: isNegativeDominant
        ? 'Audit Kualitas Makanan & Transparansi Anggaran'
        : 'Jaga Standar Kualitas Lapangan',
      summary: `Negatif ${fmtPct(pctNeg)} (${fmtNumber(counts.Negatif)}) · NSS ${nss > 0 ? `+${nss.toFixed(1)}` : nss.toFixed(1)}%.`,
      action: isNegativeDominant
        ? 'Lakukan inspeksi mendadak dapur penyedia & buka laporan anggaran.'
        : 'Pertahankan pengawasan berkala dapur penyedia.',
      chipStyle: 'bg-[#FDF2F4] text-[#A84250] border-[#F0CFD5] hover:bg-[#F9E4E8]',
      topics: [
        { label: 'Keracunan & Keamanan Pangan', filter: { sentiment: 'Negatif', q: 'keracunan', sort: 'l' } },
        { label: 'Anggaran & Korupsi', filter: { sentiment: 'Negatif', q: 'korupsi', sort: 'l' } },
        { label: 'Makanan Basi', filter: { sentiment: 'Negatif', q: 'basi', sort: 'l' } },
        { label: 'Gaji Guru', filter: { sentiment: 'Negatif', q: 'guru', sort: 'l' } },
      ],
    },
    {
      id: 'education',
      icon: MessageCircleQuestion,
      priority: pctNet >= 20 ? 'Perlu Edukasi' : 'Info Berkala',
      priorityStyle: 'bg-[#EEF7FB] text-[#005A9C] border-[#CBE4F0]',
      iconBg: 'bg-[#EAF6FB] text-[#005A9C]',
      stakeholder: 'Tim Humas',
      title: 'Susun FAQ dari Pertanyaan Publik',
      summary: `Netral ${fmtPct(pctNet)} (${fmtNumber(counts.Netral)}) didominasi pertanyaan teknis & jadwal.`,
      action: 'Publikasikan FAQ resmi terkait jadwal, sasaran sekolah, dan standar menu.',
      chipStyle: 'bg-[#EEF7FB] text-[#1B365D] border-[#CBE4F0] hover:bg-[#DFF1F9]',
      topics: [
        { label: 'Jadwal Penyaluran', filter: { sentiment: 'Netral', q: 'jadwal', sort: 'd' } },
        { label: 'Sasaran Sekolah', filter: { sentiment: 'Netral', q: 'sekolah', sort: 'd' } },
        { label: 'Menu & Gizi', filter: { sentiment: 'Netral', q: 'menu', sort: 'd' } },
      ],
    },
    {
      id: 'reinforce',
      icon: ThumbsUp,
      priority: 'Pertahankan',
      priorityStyle: 'bg-[#EDF8F5] text-[#247666] border-[#CCE8DF]',
      iconBg: 'bg-[#EDF8F5] text-[#2B8A78]',
      stakeholder: 'Dinas Pendidikan · Sekolah',
      title: 'Perluas Aspek yang Diapresiasi',
      summary: `Positif ${fmtPct(pctPos)} (${fmtNumber(counts.Positif)}) menyoroti manfaat gizi & bantuan keluarga.`,
      action: 'Libatkan UMKM lokal & evaluasi survei orang tua berkala lewat Batch CSV.',
      chipStyle: 'bg-[#EDF8F5] text-[#247666] border-[#CCE8DF] hover:bg-[#DDF2EC]',
      topics: [
        { label: 'Gizi Anak', filter: { sentiment: 'Positif', q: 'gizi', sort: 'l' } },
        { label: 'Bantu Ekonomi', filter: { sentiment: 'Positif', q: 'bantu', sort: 'l' } },
        { label: 'Cegah Stunting', filter: { sentiment: 'Positif', q: 'stunting', sort: 'l' } },
        { label: 'UMKM Lokal', filter: { sentiment: 'Positif', q: 'umkm', sort: 'l' } },
      ],
    },
    {
      id: 'channel',
      icon: Activity,
      priority: 'Fokus Kanal',
      priorityStyle: 'bg-[#EAF6FB] text-[#005A9C] border-[#BFE4F2]',
      iconBg: 'bg-[#EAF6FB] text-[#005A9C]',
      stakeholder: 'Monitoring Medsos',
      title: `Prioritaskan Respon di ${dominantPlatform}`,
      summary: `${dominantPlatform} ${fmtPct(dominantPlatformPct)}${
        peakNegDay && Number(peakNegDay.Negatif || 0) > 0
          ? ` · Puncak negatif ${formatShortDate(peakNegDay.date)} (${fmtNumber(peakNegDay.Negatif)})`
          : ''
      }.`,
      action: `Fokuskan klarifikasi cepat pada komentar ${dominantPlatform} dengan Likes tertinggi.`,
      chipStyle: 'bg-[#EAF6FB] text-[#005A9C] border-[#BFE4F2] hover:bg-[#D7EFF8]',
      topics: [
        { label: 'Keluhan Paling Viral', filter: { sentiment: 'Negatif', q: '', sort: 'l' } },
        { label: 'Apresiasi Paling Viral', filter: { sentiment: 'Positif', q: '', sort: 'l' } },
      ],
    },
  ]

  return (
    <section className="overflow-hidden rounded-xl border border-[#D4E8F2] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6F2F8] px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-[#005A9C]" />
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#1B365D]">
            Rekomendasi Aksi
          </h2>
        </div>

        <span
          className={`rounded-md border px-2.5 py-0.5 text-[10px] font-semibold ${
            isNegativeDominant
              ? 'border-[#F0CFD5] bg-[#FDF2F4] text-[#B44A58]'
              : 'border-[#CCE8DF] bg-[#EDF8F5] text-[#247666]'
          }`}
        >
          {isNegativeDominant ? `Perlu Mitigasi (${nss.toFixed(1)}%)` : `Kondusif (+${nss.toFixed(1)}%)`}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 md:grid-cols-2">
        {recommendations.map((rec) => {
          const Icon = rec.icon
          return (
            <article
              key={rec.id}
              className="flex flex-col justify-between rounded-xl border border-[#DCECF4] bg-[#F8FCFE] p-4 transition-colors hover:bg-white"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${rec.iconBg}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6B859E]">
                        {rec.stakeholder}
                      </div>
                      <h3 className="text-xs font-bold leading-snug text-[#1B365D]">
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

                <p className="mt-2.5 text-xs font-medium text-[#3B5978]">{rec.summary}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5C7D9B]">{rec.action}</p>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#E6F2F8] pt-2.5">
                {rec.topics.map((topic) => (
                  <button
                    key={topic.label}
                    type="button"
                    onClick={() => onExploreTopic?.(topic.filter)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors ${rec.chipStyle}`}
                  >
                    <span>{topic.label}</span>
                    <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                  </button>
                ))}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
