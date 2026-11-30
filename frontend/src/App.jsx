import { useEffect, useState } from 'react'
import {
  BarChart3,
  MessageSquareText,
  SlidersHorizontal,
  FlaskConical,
} from 'lucide-react'
import { api } from './api'
import BrandLogo from './components/BrandLogo'
import KpiSection from './components/KpiSection'
import TrendChart from './components/TrendChart'
import SentimentDonutCard from './components/SentimentDonutCard'
import TopWordsSection from './components/TopWordsSection'
import RecommendationSection from './components/RecommendationSection'
import LivePredictCard from './components/LivePredictCard'
import ModelMetricsCard from './components/ModelMetricsCard'
import CommentsTable from './components/CommentsTable'

const RANGES = [
  { label: '7H', value: 7 },
  { label: '14H', value: 14 },
  { label: '30H', value: 30 },
  { label: 'Semua', value: 0 },
]

const NAV_ITEMS = [
  { id: 'overview', label: 'Ringkasan', shortLabel: 'Ringkasan', icon: BarChart3 },
  { id: 'predict', label: 'Uji Sentimen', shortLabel: 'Uji Live', icon: FlaskConical },
  { id: 'comments', label: 'Arsip Komentar', shortLabel: 'Arsip', icon: MessageSquareText },
  { id: 'metrics', label: 'Evaluasi Model', shortLabel: 'Evaluasi', icon: SlidersHorizontal },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const [days, setDays] = useState(0)
  const [commentFilter, setCommentFilter] = useState(null)
  const [summary, setSummary] = useState(null)
  const [trend, setTrend] = useState([])
  const [topWords, setTopWords] = useState({})
  const [metrics, setMetrics] = useState(null)

  function handleExploreTopic(filter) {
    setCommentFilter({ ...filter, nonce: Date.now() })
    setActiveTab('comments')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    let active = true
    Promise.all([api.getSummary(days), api.getTrend(days || 30)])
      .then(([sumData, trendData]) => {
        if (!active) return
        setSummary(sumData)
        setTrend(trendData.series || [])
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [days])

  useEffect(() => {
    api.getTopWords(15).then(setTopWords).catch(() => {})
    api.getModelMetrics().then(setMetrics).catch(() => {})
  }, [])

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab)

  return (
    <div className="flex min-h-screen bg-[#F4F9FC] text-[#1B365D] antialiased font-sans">
      {/* Soft Ocean-Tinted Sidebar (Low Contrast) */}
      <aside className="hidden w-56 shrink-0 flex-col border-r border-[#D4E8F2] bg-[#EAF4FA] md:flex">
        <div>
          <div className="flex items-center gap-2.5 border-b border-[#D4E8F2] px-5 py-4">
            <BrandLogo className="h-8 w-8 shrink-0" />
            <span className="text-sm font-bold tracking-tight text-[#1B365D]">
              Sentimen MBG
            </span>
          </div>

          <nav className="space-y-1 p-3">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#005A9C] text-white'
                      : 'text-[#3B5978] hover:bg-[#DDF0F9] hover:text-[#1B365D]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[#A0E0EF]' : 'text-[#5C7D9B]'
                    }`}
                  />
                  <span className="truncate">{label}</span>
                </button>
              )
            })}
          </nav>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-[#D4E8F2] bg-white/90 backdrop-blur-md">
          {/* Desktop Top Bar */}
          <div className="mx-auto hidden max-w-7xl items-center justify-between gap-4 px-6 py-3.5 sm:px-8 md:flex">
            <h1 className="text-sm font-bold tracking-tight text-[#1B365D]">
              {currentNav?.label}
            </h1>

            {(activeTab === 'overview' || activeTab === 'comments') && (
              <div className="inline-flex items-center gap-1 rounded-lg border border-[#D4E8F2] bg-[#EEF7FB] p-0.5">
                {RANGES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setDays(r.value)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      days === r.value
                        ? 'bg-[#005A9C] text-white'
                        : 'text-[#4B6B8A] hover:text-[#1B365D]'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Top Bar */}
          <div className="flex items-center justify-between border-b border-[#D4E8F2] bg-white px-4 py-2.5 md:hidden">
            <div className="flex items-center gap-2">
              <BrandLogo className="h-7 w-7 shrink-0" />
              <span className="text-xs font-bold tracking-tight text-[#1B365D]">
                {currentNav?.shortLabel || 'Sentimen MBG'}
              </span>
            </div>

            {(activeTab === 'overview' || activeTab === 'comments') && (
              <div className="inline-flex items-center gap-0.5 rounded-lg border border-[#D4E8F2] bg-[#EEF7FB] p-0.5">
                {RANGES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setDays(r.value)}
                    className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors ${
                      days === r.value
                        ? 'bg-[#005A9C] text-white'
                        : 'text-[#4B6B8A]'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Navigation Tabs */}
          <div className="flex gap-1.5 overflow-x-auto bg-[#EAF4FA] px-3.5 py-2 scrollbar-none md:hidden">
            {NAV_ITEMS.map(({ id, shortLabel, icon: Icon }) => {
              const active = activeTab === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#005A9C] text-white'
                      : 'bg-white/80 text-[#3B5978]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{shortLabel}</span>
                </button>
              )
            })}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
          {activeTab === 'overview' && (
            <div className="space-y-5">
              <KpiSection summary={summary} days={days} />

              <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <TrendChart series={trend} />
                </div>
                <div className="lg:col-span-4">
                  <SentimentDonutCard summary={summary} />
                </div>
              </div>

              <TopWordsSection topWords={topWords} />

              <RecommendationSection
                summary={summary}
                trend={trend}
                days={days}
                onExploreTopic={handleExploreTopic}
              />
            </div>
          )}

          {activeTab === 'predict' && <LivePredictCard />}
          {activeTab === 'comments' && <CommentsTable days={days} initialFilter={commentFilter} />}
          {activeTab === 'metrics' && <ModelMetricsCard metrics={metrics} />}
        </main>
      </div>
    </div>
  )
}
