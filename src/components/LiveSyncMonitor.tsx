import React, { useState } from 'react';
import { SyncEventLog } from '../types';
import { Activity, RefreshCw, Filter, Sparkles, AlertTriangle, CheckCircle2, Clock, Zap } from 'lucide-react';

interface LiveSyncMonitorProps {
  logs: SyncEventLog[];
  onTriggerEventPass: () => void;
}

export const LiveSyncMonitor: React.FC<LiveSyncMonitorProps> = ({
  logs,
  onTriggerEventPass
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');

  const filteredLogs = filterType === 'ALL'
    ? logs
    : logs.filter(l => l.eventType === filterType);

  const getEventBadge = (type: string) => {
    switch (type) {
      case 'SYNC_SUCCESS':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'TRANSFORM_APPLIED':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'CONFLICT_DETECTED':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'SCHEMA_DRIFT':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'LATENCY_SPIKE':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400 animate-pulse" /> Live Stream Replication Console
            <span className="text-xs font-mono font-normal bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded border border-emerald-500/30">
              Live Event Feed
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Streaming audit telemetry monitoring Echo Path message propagation and YGeni transformation outcomes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-white text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Event Types</option>
            <option value="SYNC_SUCCESS">Sync Success</option>
            <option value="TRANSFORM_APPLIED">YGeni Transform Applied</option>
            <option value="CONFLICT_DETECTED">Conflict Detected</option>
            <option value="SCHEMA_DRIFT">Schema Drift Patched</option>
            <option value="LATENCY_SPIKE">Latency Spike</option>
          </select>

          <button
            onClick={onTriggerEventPass}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-indigo-600/30"
          >
            <Zap className="w-3.5 h-3.5" /> Pump Event
          </button>
        </div>
      </div>

      {/* Streaming Events List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 font-mono text-xs">
        <div className="flex items-center justify-between text-slate-400 text-[11px] pb-2 border-b border-slate-800 font-sans font-bold">
          <span>Timestamp & Pipeline</span>
          <span>Route & Metric</span>
        </div>

        <div className="space-y-2.5">
          {filteredLogs.map((log) => {
            const badgeClass = getEventBadge(log.eventType);

            return (
              <div
                key={log.id}
                className="bg-slate-950 border border-slate-800/80 p-3.5 rounded-xl hover:border-slate-700 transition-all space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-slate-500 text-[11px] font-bold">{log.timestamp}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${badgeClass}`}>
                      {log.eventType}
                    </span>
                    <span className="text-white font-sans font-bold text-xs">{log.echoPathName}</span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-slate-400">
                    <span>
                      Latency: <span className="text-emerald-400 font-bold">{log.latencyMs} ms</span>
                    </span>
                    <span>
                      Synced: <span className="text-cyan-400 font-bold">{log.recordsCount} records</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-300 pt-1 border-t border-slate-900">
                  <span className="text-slate-400">
                    {log.sourceNode} <span className="text-indigo-400">➔</span> {log.targetNode}
                  </span>
                  <p className="text-slate-300 font-sans text-xs">{log.details}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
