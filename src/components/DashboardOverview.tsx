/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Cpu, 
  Database, 
  Terminal, 
  Layers, 
  TrendingUp, 
  ArrowUpRight, 
  RefreshCw,
  Bell,
  Clock,
  ExternalLink,
  ShieldAlert,
  Server
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { SaaSAnalytics, SystemMetric, SystemLog } from '../types';

interface DashboardOverviewProps {
  logsList: SystemLog[];
  onTriggerLog: (level: 'info' | 'warn' | 'error', service: string, message: string) => void;
  userTier: string;
}

export default function DashboardOverview({ logsList, onTriggerLog, userTier }: DashboardOverviewProps) {
  const [summary, setSummary] = useState<SaaSAnalytics | null>(null);
  const [metricsData, setMetricsData] = useState<SystemMetric[]>([]);
  const [activeMetricTab, setActiveMetricTab] = useState<'tokens' | 'latency' | 'hardware'>('tokens');
  const [loading, setLoading] = useState<boolean>(true);

  const fetchDashboardStats = async () => {
    try {
      const summaryRes = await fetch('/api/analytics/summary');
      const statsData = await summaryRes.json();
      setSummary(statsData);

      const seriesRes = await fetch('/api/analytics/timeseries');
      const seriesData = await seriesRes.json();
      if (seriesData.timeseries) {
        setMetricsData(seriesData.timeseries);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
    const interval = setInterval(fetchDashboardStats, 15000); // 15s refresh
    return () => clearInterval(interval);
  }, [userTier]);

  const handleRefresh = () => {
    setLoading(true);
    fetchDashboardStats();
    onTriggerLog('info', 'TELEMETRY_CONTROLLER', 'Triggered client dashboard metrics refresh.');
  };

  const totalQuota = summary?.maxQuota || 50000;
  const utilizedQuotaPercent = summary ? Math.min(100, (summary.usedQuota / totalQuota) * 100) : 0;

  return (
    <div className="space-y-6">
      
      {/* Upper Status Ribbon */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white border border-slate-200/80 rounded-xl px-6 py-4 shadow-3xs">
        <div>
          <h2 className="font-bold text-slate-800 text-sm">Workspace Telemetry Centre</h2>
          <p className="text-slate-400 text-xs text-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
            Real-time server monitoring & cloud consumption metrics (Active Member: {userTier.toUpperCase()} Seat)
          </p>
        </div>

        <button 
          onClick={handleRefresh}
          disabled={loading}
          className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-500 text-xs font-semibold flex items-center justify-center gap-1.5 self-start sm:self-center transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Update Telemetry
        </button>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        
        {/* Total Calls */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-3xs space-y-3">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">API Invocations</span>
            <Activity className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-display text-slate-800">{summary?.totalCalls || 148}</span>
            <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-bold font-mono inline-flex items-center">
              <ArrowUpRight className="w-2.5 h-2.5" /> +12.4%
            </span>
          </div>
          <p className="text-[10px] text-slate-400">Total processed prompt requests.</p>
        </div>

        {/* Tokens Consumed */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-3xs space-y-3">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Tokens Processed</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-display text-slate-800">{(summary?.totalTokens || 352400).toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 font-mono">Tokens</span>
          </div>
          <p className="text-[10px] text-slate-400">Weighted context tokens.</p>
        </div>

        {/* Operational Expense */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-3xs space-y-3">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Models Cost (M-USD)</span>
            <Database className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-display text-slate-800">${summary?.totalCost || '0.5280'}</span>
            <span className="text-[10px] text-slate-400 font-mono">USD</span>
          </div>
          <p className="text-[10px] text-slate-400">Calculated AWS cluster expenses.</p>
        </div>

        {/* Quota Usage */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-3xs space-y-3">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Workspace Quota</span>
            <span className="text-[10px] font-bold text-slate-500 font-mono uppercase">{utilizedQuotaPercent.toFixed(1)}%</span>
          </div>
          <div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-slate-900 h-full transition-all duration-500" 
                style={{ width: `${utilizedQuotaPercent}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center mt-2 text-[10px] text-slate-400 font-mono">
              <span>{Math.round(summary?.usedQuota || 352400 / 1000)}K used</span>
              <span>{Math.round(totalQuota / 1000)}K max</span>
            </div>
          </div>
        </div>

      </div>

      {/* Main Charts & Logs block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* charts block */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-3xs space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-semibold text-slate-800 text-sm">Timeseries Log Visualizer</h3>
              <p className="text-slate-400 text-xs">Tracking server response envelopes over 24-hour cycles.</p>
            </div>

            <div className="flex gap-1 border border-slate-200/80 p-0.5 rounded-lg bg-slate-50">
              <button
                onClick={() => setActiveMetricTab('tokens')}
                className={`px-3 py-1 text-xs rounded-md transition ${activeMetricTab === 'tokens' ? 'bg-white font-semibold text-slate-800 shadow-3xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Tokens
              </button>
              <button
                onClick={() => setActiveMetricTab('latency')}
                className={`px-3 py-1 text-xs rounded-md transition ${activeMetricTab === 'latency' ? 'bg-white font-semibold text-slate-800 shadow-3xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Latency
              </button>
              <button
                onClick={() => setActiveMetricTab('hardware')}
                className={`px-3 py-1 text-xs rounded-md transition ${activeMetricTab === 'hardware' ? 'bg-white font-semibold text-slate-800 shadow-3xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Sys Temp
              </button>
            </div>
          </div>

          <div className="h-68">
            {metricsData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400 font-mono text-xs">Awaiting log arrays...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                {activeMetricTab === 'tokens' ? (
                  <AreaChart data={metricsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorTokens" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1e293b" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#1e293b" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                    <Area type="monotone" dataKey="tokens" stroke="#0f172a" strokeWidth={2} fillOpacity={1} fill="url(#colorTokens)" />
                  </AreaChart>
                ) : activeMetricTab === 'latency' ? (
                  <LineChart data={metricsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} unit="ms" />
                    <Tooltip contentStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                    <Line type="monotone" dataKey="latency" stroke="#64748b" strokeWidth={2.5} dot={false} />
                  </LineChart>
                ) : (
                  <AreaChart data={metricsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} unit="%" />
                    <Tooltip contentStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                    <defs>
                      <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.08}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="cpu" name="CPU" stroke="#dc2626" strokeWidth={1.5} fillOpacity={1} fill="url(#colorCpu)" />
                    <Area type="monotone" dataKey="memory" name="RAM" stroke="#3b82f6" strokeWidth={1.5} fill="none" />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Live System Log stream */}
        <div className="bg-slate-950 text-slate-100 rounded-xl p-5 shadow-3xs space-y-4 font-mono">
          <div className="flex justify-between items-center border-b border-slate-900 pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-slate-400" />
              <span className="font-semibold text-xs text-slate-300">Auditing Node Logs</span>
            </div>
            <span className="text-[10px] text-slate-500 uppercase">Live Audit Stream</span>
          </div>

          <div className="h-68 overflow-y-auto space-y-2 text-xs leading-relaxed text-slate-400 pr-1 select-text">
            {logsList.map(item => (
              <div key={item.id} className="border-b border-slate-900/60 pb-1.5 font-mono text-[11px]">
                <div className="flex items-center justify-between text-slate-500 mb-0.5">
                  <span className="text-[9px]">{new Date(item.timestamp).toLocaleTimeString()}</span>
                  <span className="font-bold tracking-wider">{item.service}</span>
                </div>
                <p className={`${
                  item.level === 'error' ? 'text-red-400' :
                  item.level === 'warn' ? 'text-yellow-400' :
                  'text-slate-300'
                }`}>
                  <span className="font-bold mr-1">
                    {item.level === 'error' ? '❌ [ERR]' :
                     item.level === 'warn' ? '⚠️ [WARN]' :
                     '▶ [INFO]'}
                  </span>
                  {item.message}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Cloud Health Node specs */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-3xs">
        <h3 className="font-semibold text-slate-800 text-xs mb-4 uppercase tracking-widest text-slate-400">AWS Infrastructure Diagnostics</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex gap-3">
            <Server className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-800 text-sm">ECS Cluster status</p>
              <p className="text-slate-500 text-xs mt-0.5">Dual task instances running inside AWS us-east-1 (Auto-balancing: Active).</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Database className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-800 text-sm">RDS PostgreSQL Database</p>
              <p className="text-slate-500 text-xs mt-0.5">Write metrics synced. Uptime SLA maintains 99.998% compliance.</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Clock className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-800 text-sm">Mean Response Envelope</p>
              <p className="text-slate-500 text-xs mt-0.5">Average API latency resolved at 410ms (LLM retrieval excluded).</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
