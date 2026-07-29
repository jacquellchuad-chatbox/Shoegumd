import React from 'react';
import { Network, Cpu, Zap, Activity, ShieldCheck, RefreshCw, Layers } from 'lucide-react';
import { SystemStats } from '../types';

interface NavbarProps {
  stats: SystemStats;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onRunSimulation: () => void;
  isSimulating: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  stats,
  activeTab,
  setActiveTab,
  onRunSimulation,
  isSimulating
}) => {
  const tabs = [
    { id: 'topology', label: 'Topology Canvas', icon: Network },
    { id: 'echo-paths', label: 'Echo Paths', icon: Layers },
    { id: 'ygeni-studio', label: 'YGeni AI Studio', icon: Cpu },
    { id: 'conflicts', label: 'Conflict Engine', icon: ShieldCheck, badge: 2 },
    { id: 'connectors', label: 'Cloud Connectors', icon: Zap },
    { id: 'monitor', label: 'Live Stream Monitor', icon: Activity },
  ];

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-40 shadow-xl">
      {/* Top Banner Stats Bar */}
      <div className="bg-slate-950/80 border-b border-slate-800/80 px-4 py-1.5 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-semibold text-slate-200">System Status:</span>
              <span className="text-emerald-400 font-medium">{stats.healthPercentage}% Operational</span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 text-slate-400">
              <span>Active Paths:</span>
              <span className="text-slate-200 font-mono font-semibold">{stats.activeEchoPaths}</span>
            </div>

            <div className="hidden md:flex items-center gap-1.5 text-slate-400">
              <span>Avg Latency:</span>
              <span className="text-cyan-400 font-mono font-semibold">{stats.globalAvgLatencyMs} ms</span>
            </div>

            <div className="hidden lg:flex items-center gap-1.5 text-slate-400">
              <span>YGeni Auto-Resolved:</span>
              <span className="text-purple-400 font-mono font-semibold">{stats.yGeniAutoResolvedConflicts.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onRunSimulation}
              disabled={isSimulating}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold transition-all shadow-sm ${
                isSimulating
                  ? 'bg-purple-900/60 text-purple-300 border border-purple-700/50 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-900/30'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
              {isSimulating ? 'Syncing Streams...' : 'Trigger Sync Pass'}
            </button>
            
            <div className="bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded font-mono text-[11px] border border-slate-700/60">
              YGeni AI v3.6
            </div>
          </div>
        </div>
      </div>

      {/* Main Nav Header */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 border border-indigo-400/30">
            <div className="flex items-center justify-center relative">
              <Layers className="w-5 h-5 text-cyan-200 absolute" />
              <Zap className="w-3.5 h-3.5 text-amber-300 relative z-10 translate-x-1 -translate-y-1" />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white font-sans">
                EchoPaths <span className="text-indigo-400 font-mono font-normal">×</span> YGeni
              </h1>
              <span className="bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold">
                Multi-Cloud Sync
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Seamless Cross-Cloud Data Stream Replication & AI Schema Transformation
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex items-center gap-1 bg-slate-950/70 p-1 rounded-xl border border-slate-800 overflow-x-auto w-full md:w-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap relative ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge && tab.badge > 0 && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    isActive ? 'bg-amber-400 text-slate-950' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
