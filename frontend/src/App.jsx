import { useEffect, useState } from 'react'
import { BarChart3, MessageSquareText, SlidersHorizontal, FlaskConical, ShieldCheck, Activity } from 'lucide-react'
import { api } from './api'
import KpiSection from './components/KpiSection'
import TrendChart from './components/TrendChart'
import TopWordsSection from './components/TopWordsSection'
import LivePredictCard from './components/LivePredictCard'
import ModelMetricsCard from './components/ModelMetricsCard'
import CommentsTable from './components/CommentsTable'

const RANGES = [
  { label: '7H', full: '7 hari terakhir', value: 7 },
  { label: '14H', full: '14 hari terakhir', value: 14 },
  { label: '30H', full: '30 hari terakhir', value: 30 },
  { label: 'Semua', full: 'Seluruh data', value: 0 },
]

const NAV_ITEMS = [
  { id: 'overview', label: 'Ringkasan Eksekutif', icon: BarChart3 },
  { id: 'predict', label: 'Uji Sentimen Live', icon: FlaskConical },
  { id: 'comments', label: 'Arsip Komentar', icon: MessageSquareText },
  { id: 'metrics', label: 'Evaluasi & Arsitektur', icon: SlidersHorizontal },
]

function getTelemetryDisplay(telemetry) {
  if (telemetry.state === 'operational') {
    return {
      statusText: 'Sistem Operasional',
      dotClass: 'bg-emerald-500 shadow-xs shadow-emerald-500/50',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      meta: telemetry.latencyMs ? `${telemetry.latencyMs} ms` : 'Siap',
    }
  }
  if (telemetry.state === 'degraded') {
    return {
      statusText: 'Layanan Terbatas',
      dotClass: 'bg-amber-500 shadow-xs shadow-amber-500/50',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
      meta: 'Parsial',
    }
  }
  if (telemetry.state === 'offline') {
    return {
      statusText: 'Server Offline',
      dotClass: 'bg-rose-500',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
      meta: 'Mati',
    }
  }
  return {
    statusText: 'Sinkronisasi...',
    dotClass: 'bg-blue-400 animate-pulse',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    meta: '...',
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const [days, setDays] = useState(0)
  const [telemetry, setTelemetry] = useState({
    state: 'syncing',
    latencyMs: null,
    modelReady: false,
    dbReady: false,
  })
  const [summary, setSummary] = useState(null)
  const [trend, setTrend] = useState([])
  const [topWords, setTopWords] = useState({})
  const [metrics, setMetrics] = useState(null)

  useEffect(() => {
    let active = true
    const checkHealth = () => {
      api
        .getHealth()
        .then((res) => {
          if (!active) return
          const fullReady = Boolean(res.model_loaded && res.db_exists)
          setTelemetry({
            state: fullReady ? 'operational' : 'degraded',
            latencyMs: res.latencyMs,
            modelReady: Boolean(res.model_loaded),
            dbReady: Boolean(res.db_exists),
          })
        })
        .catch(() => {
          if (!active) return
          setTelemetry({
            state: 'offline',
            latencyMs: null,
            modelReady: false,
            dbReady: false,
          })
        })
    }

    checkHealth()
    const interval = setInterval(checkHealth, 30000)
    return () => {
      active = false
      clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    let active = true
    const t0 = performance.now()
    Promise.all([api.getSummary(days), api.getTrend(days || 30)])
      .then(([sumData, trendData]) => {
        if (!active) return
        const elapsed = Math.max(1, Math.round(performance.now() - t0))
        setSummary(sumData)
        setTrend(trendData.series || [])
        setTelemetry((prev) =>
          prev.state === 'offline' || prev.state === 'syncing'
            ? { state: 'operational', latencyMs: elapsed, modelReady: true, dbReady: true }
            : prev,
        )
      })
      .catch(() => {
        if (active) {
          setTelemetry((prev) => ({ ...prev, state: 'offline' }))
        }
      })
    return () => {
      active = false
    }
  }, [days])

  useEffect(() => {
    api.getTopWords(15).then(setTopWords).catch(() => {})
    api.getModelMetrics().then(setMetrics).catch(() => {})
  }, [])

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab)
  const statusInfo = getTelemetryDisplay(telemetry)

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      {/* Desktop Sidebar — Clean Modern Deep Slate / Royal Blue Accent */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200/90 bg-white md:flex">
        <div>
          {/* Brand Header */}
          <div className="border-b border-slate-100 px-6 py-5.5">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-md shadow-blue-500/20">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold tracking-widest text-blue-600 uppercase">
                  Kebijakan Publik
                </span>
                <h2 className="text-base font-bold tracking-tight text-slate-900 leading-tight">
                  Sentimen MBG
                </h2>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-slate-500 leading-relaxed">
              Observatorium opini publik berbasis Pure FastText &amp; BiLSTM.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="p-3">
            <div className="px-3 py-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Modul Navigasi
            </div>
            <nav className="space-y-1">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                      active
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/25 ring-1 ring-blue-600'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                    {label}
                  </button>
                )
              })}
            </nav>
          </div>
        </div>

        {/* System Telemetry Badge */}
        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <span className={`h-2 w-2 rounded-full ${statusInfo.dotClass}`} />
                {statusInfo.statusText}
              </span>
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                {statusInfo.meta}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-slate-200/60 pt-2 text-[10px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-blue-500" />
                BiLSTM Aktif
              </span>
              <span className="font-mono text-slate-600">SQLite Indeks</span>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between px-1 text-[11px] text-slate-400">
            <span>Kelompok 14 · ML Kelas B</span>
            <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-slate-900">
                  {currentNav?.label}
                </h1>
                <span className="rounded-md border border-blue-100 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                  Program Makan Bergizi Gratis
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Klasifikasi sentimen publik berbasis Pure FastText Skip-Gram &amp; Bidirectional LSTM
              </p>
            </div>

            {/* Filter Timeframe Buttons */}
            {(activeTab === 'overview' || activeTab === 'comments') && (
              <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1">
                {RANGES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    title={r.full}
                    onClick={() => setDays(r.value)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                      days === r.value
                        ? 'bg-white text-blue-600 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Navigation Tabs */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-slate-50 px-4 py-2 md:hidden">
            {NAV_ITEMS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        {/* Main Content Body */}
        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {activeTab === 'overview' && (
            <>
              <KpiSection summary={summary} days={days} />
              <TrendChart series={trend} />
              <TopWordsSection topWords={topWords} />
            </>
          )}

          {activeTab === 'predict' && <LivePredictCard />}
          {activeTab === 'comments' && <CommentsTable days={days} />}
          {activeTab === 'metrics' && <ModelMetricsCard metrics={metrics} />}
        </main>
      </div>
    </div>
  )
}
