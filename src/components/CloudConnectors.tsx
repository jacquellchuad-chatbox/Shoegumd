import React, { useState } from 'react';
import { CloudNode } from '../types';
import { Zap, Server, Database, Globe, Boxes, CheckCircle2, RefreshCw, Shield, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';

interface CloudConnectorsProps {
  nodes: CloudNode[];
  onPingNode: (nodeId: string) => void;
}

export const CloudConnectors: React.FC<CloudConnectorsProps> = ({
  nodes,
  onPingNode
}) => {
  const [pingingId, setPingingId] = useState<string | null>(null);

  const handleTestPing = (nodeId: string) => {
    setPingingId(nodeId);
    setTimeout(() => {
      onPingNode(nodeId);
      setPingingId(null);
    }, 800);
  };

  const getProviderColor = (provider: string) => {
    switch (provider) {
      case 'aws': return 'from-amber-500/20 to-amber-600/10 border-amber-500/30 text-amber-400';
      case 'gcp': return 'from-blue-500/20 to-blue-600/10 border-blue-500/30 text-blue-400';
      case 'azure': return 'from-cyan-500/20 to-cyan-600/10 border-cyan-500/30 text-cyan-400';
      case 'cloudflare': return 'from-orange-500/20 to-orange-600/10 border-orange-500/30 text-orange-400';
      case 'snowflake': return 'from-sky-500/20 to-sky-600/10 border-sky-500/30 text-sky-400';
      case 'kafka': return 'from-purple-500/20 to-purple-600/10 border-purple-500/30 text-purple-400';
      default: return 'from-slate-500/20 to-slate-600/10 border-slate-500/30 text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-cyan-400" /> Multi-Cloud Gateway Connectors
            <span className="text-xs font-mono font-normal bg-cyan-500/20 text-cyan-300 px-2.5 py-0.5 rounded border border-cyan-500/30">
              {nodes.length} Cloud Nodes Connected
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Low-latency cloud ingress/egress proxies supporting AWS, GCP, Azure, Cloudflare R2, Snowflake, and Confluent Kafka.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono">Transit Encryption: TLS 1.3 / mTLS</span>
        </div>
      </div>

      {/* Cloud Node Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {nodes.map((node) => {
          const isPinging = pingingId === node.id;
          const providerStyle = getProviderColor(node.provider);

          return (
            <div
              key={node.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 hover:border-slate-700 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Node Title & Provider Badge */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className={`p-2.5 rounded-xl bg-gradient-to-br ${providerStyle} border`}>
                    <Server className="w-5 h-5" />
                  </div>

                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border font-mono ${providerStyle}`}>
                    {node.provider}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white mb-0.5">{node.name}</h3>
                <p className="text-xs text-slate-400 font-mono mb-3">{node.region}</p>

                {/* Service Specs */}
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Service:</span>
                    <span className="text-slate-200 font-semibold">{node.serviceType}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Latency:</span>
                    <span className="text-emerald-400 font-bold">{node.latencyMs} ms</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Today Synced:</span>
                    <span className="text-cyan-400 font-bold">{(node.recordsProcessedToday / 1000000).toFixed(2)}M rec</span>
                  </div>
                </div>
              </div>

              {/* Ingress / Egress Stats */}
              <div className="pt-3 border-t border-slate-800 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80 flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <ArrowDownRight className="w-3.5 h-3.5 text-cyan-400" /> In
                    </span>
                    <span className="text-cyan-300 font-semibold">{node.ingressGb} GB</span>
                  </div>

                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80 flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <ArrowUpRight className="w-3.5 h-3.5 text-purple-400" /> Out
                    </span>
                    <span className="text-purple-300 font-semibold">{node.egressGb} GB</span>
                  </div>
                </div>

                <button
                  onClick={() => handleTestPing(node.id)}
                  disabled={isPinging}
                  className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isPinging ? 'animate-spin text-cyan-400' : ''}`} />
                  {isPinging ? 'Benchmarking Latency...' : 'Test Connection Latency'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
