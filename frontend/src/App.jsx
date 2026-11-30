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
  { id: 'overview', label: 'Ringkasan Eksekutif', shortLabel: 'Ringkasan', icon: BarChart3 },
  { id: 'predict', label: 'Uji Sentimen Live', shortLabel: 'Uji Live', icon: FlaskConical },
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
    <div className="flex min-h-screen bg-[#F4F7FB] text-slate-800 antialiased font-sans">
      {/* Desktop Sidebar — Clean & Consistent */}
      <aside className="hidden w-60 shrink-0 flex-col bg-[#192038] text-slate-300 md:flex shadow-lg shadow-slate-900/10">
        <div>
          {/* Brand Header */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
            <BrandLogo className="h-9 w-9 shrink-0 drop-shadow-sm" />
            <div className="min-w-0">
              <div className="text-sm font-bold tracking-tight text-white leading-tight">
                Sentimen MBG
              </div>
              <div className="text-[10px] font-medium text-slate-400 truncate">
                Analitik Opini Publik
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="px-3 py-4">
            <div className="px-3 pb-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
              Menu Utama
            </div>
            <nav className="space-y-1">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold transition-all duration-150 ${
                      active
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        active ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    />
                    <span className="truncate">{label}</span>
                  </button>
                )
              })}
            </nav>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Header — Consistent Height & Padding */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
          {/* Desktop Top Bar */}
          <div className="hidden md:flex mx-auto max-w-7xl items-center justify-between gap-4 px-6 py-3.5 sm:px-8">
            <h1 className="text-sm font-bold tracking-tight text-slate-900">
              {currentNav?.label}
            </h1>

            {/* Timeframe Filter Buttons */}
            {(activeTab === 'overview' || activeTab === 'comments') && (
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 border border-slate-200/60 shadow-xs">
                {RANGES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setDays(r.value)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all duration-150 ${
                      days === r.value
                        ? 'bg-white text-indigo-600 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Top App Bar */}
          <div className="flex md:hidden items-center justify-between px-4 py-2.5 bg-white border-b border-slate-150">
            <div className="flex items-center gap-2.5">
              <BrandLogo className="h-7 w-7 shrink-0" />
              <span className="text-xs font-bold tracking-tight text-slate-900">
                {currentNav?.shortLabel || 'Sentimen MBG'}
              </span>
            </div>

            {/* Mobile Timeframe Selector */}
            {(activeTab === 'overview' || activeTab === 'comments') && (
              <div className="inline-flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 border border-slate-200/60">
                {RANGES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setDays(r.value)}
                    className={`rounded px-2 py-1 text-[11px] font-semibold transition ${
                      days === r.value
                        ? 'bg-white text-indigo-600 shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Navigation Tabs */}
          <div className="flex gap-1.5 overflow-x-auto px-3.5 py-2 md:hidden bg-[#192038] scrollbar-none">
            {NAV_ITEMS.map(({ id, shortLabel, icon: Icon }) => {
              const active = activeTab === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                      : 'bg-white/10 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{shortLabel}</span>
                </button>
              )
            })}
          </div>
        </header>

        {/* Content Body with Unified Spacing & Standard Container */}
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
          {activeTab === 'overview' && (
            <div className="space-y-5">
              {/* Row 1: 4 Metric Cards */}
              <KpiSection summary={summary} days={days} />

              {/* Row 2: 2-Column Section (Trend Chart 8 Cols + Donut Widget 4 Cols) */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-8">
                  <TrendChart series={trend} />
                </div>
                <div className="lg:col-span-4">
                  <SentimentDonutCard summary={summary} />
                </div>
              </div>

              {/* Row 3: Top Words Section */}
              <TopWordsSection topWords={topWords} />

              {/* Row 4: Dynamic Policy Recommendations */}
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
