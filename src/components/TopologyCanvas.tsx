import React, { useState } from 'react';
import { CloudNode, EchoPath } from '../types';
import { Database, Server, Globe, Boxes, Zap, BarChart3, Activity, ArrowRight, Play, Pause, Sparkles, Filter, CheckCircle2, Clock } from 'lucide-react';

interface TopologyCanvasProps {
  nodes: CloudNode[];
  echoPaths: EchoPath[];
  onSelectPath: (pathId: string) => void;
  onSelectNode: (nodeId: string) => void;
}

export const TopologyCanvas: React.FC<TopologyCanvasProps> = ({
  nodes,
  echoPaths,
  onSelectPath,
  onSelectNode,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('node-aws-dynamo');
  const [selectedPathId, setSelectedPathId] = useState<string | null>('ep-01');
  const [isFlowActive, setIsFlowActive] = useState(true);

  // Position nodes on canvas canvas layout grid
  const getNodePos = (id: string) => {
    switch (id) {
      case 'node-aws-dynamo': return { x: 140, y: 130 };
      case 'node-kafka-cluster': return { x: 420, y: 90 };
      case 'node-azure-cosmos': return { x: 140, y: 350 };
      case 'node-gcp-bigquery': return { x: 700, y: 130 };
      case 'node-snowflake-dw': return { x: 700, y: 350 };
      case 'node-cloudflare-r2': return { x: 420, y: 350 };
      default: return { x: 300, y: 200 };
    }
  };

  const getProviderBadgeColor = (provider: string) => {
    switch (provider) {
      case 'aws': return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'gcp': return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'azure': return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
      case 'cloudflare': return 'bg-orange-500/10 text-orange-400 border-orange-500/30';
      case 'snowflake': return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      case 'kafka': return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
    }
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Database': return Database;
      case 'Server': return Server;
      case 'Globe': return Globe;
      case 'Boxes': return Boxes;
      case 'Zap': return Zap;
      case 'BarChart3': return BarChart3;
      default: return Database;
    }
  };

  const activeNode = nodes.find(n => n.id === selectedNodeId) || nodes[0];
  const activePath = echoPaths.find(p => p.id === selectedPathId) || echoPaths[0];

  return (
    <div className="space-y-6">
      {/* Topology Canvas Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            Multi-Cloud Echo Path Data Topology
            <span className="text-xs font-mono font-normal bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/30">
              Live Flow Map
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-time visual routing map of active data echo streams, replication lines, and YGeni AI transformation gateways.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsFlowActive(!isFlowActive)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              isFlowActive
                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                : 'bg-indigo-600 border-indigo-500 text-white'
            }`}
          >
            {isFlowActive ? (
              <>
                <Pause className="w-3.5 h-3.5 text-amber-400" /> Freeze Stream Motion
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-emerald-400" /> Resume Stream Motion
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive SVG Canvas Area */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-2xl p-4 min-h-[480px] relative overflow-hidden flex flex-col justify-between shadow-inner">
          {/* Subtle Grid Pattern Background */}
          <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] opacity-40 pointer-events-none" />

          {/* Canvas Title Overlay */}
          <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800/80">
            <div className="flex items-center gap-2 font-mono">
              <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>ACTIVE ECHO STREAMS: {echoPaths.filter(p => p.status === 'running' || p.status === 'syncing').length} PIPELINES</span>
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-emerald-400 inline-block"></span> Echo Path Active</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-amber-400 inline-block"></span> YGeni AI Transform</span>
            </div>
          </div>

          {/* SVG Connection Lines & Animated Flow Particles */}
          <div className="relative w-full h-[400px]">
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <defs>
                <linearGradient id="activeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8" />
                  <stop offset="50%" stopColor="#6366f1" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#a855f7" stopOpacity="0.8" />
                </linearGradient>
                <linearGradient id="ygeniGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ec4899" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.9" />
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>

              {/* Draw Echo Path Lines */}
              {echoPaths.map((path) => {
                const sourcePos = getNodePos(path.sourceNodeId);
                return path.targetNodeIds.map((targetId) => {
                  const targetPos = getNodePos(targetId);
                  const isSelected = selectedPathId === path.id;
                  const hasAI = path.yGeniTransformEnabled;

                  // Curve control points for smooth Bezier path
                  const dx = targetPos.x - sourcePos.x;
                  const dy = targetPos.y - sourcePos.y;
                  const cx1 = sourcePos.x + dx * 0.5;
                  const cy1 = sourcePos.y;
                  const cx2 = sourcePos.x + dx * 0.5;
                  const cy2 = targetPos.y;

                  const pathD = `M ${sourcePos.x} ${sourcePos.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${targetPos.x} ${targetPos.y}`;

                  return (
                    <g key={`${path.id}-${targetId}`} className="pointer-events-auto cursor-pointer" onClick={() => setSelectedPathId(path.id)}>
                      {/* Base Line */}
                      <path
                        d={pathD}
                        fill="none"
                        stroke={hasAI ? "url(#ygeniGrad)" : "url(#activeGrad)"}
                        strokeWidth={isSelected ? 4 : 2}
                        strokeDasharray={path.status === 'paused' ? '6,6' : 'none'}
                        opacity={isSelected ? 1 : 0.45}
                        filter={isSelected ? "url(#glow)" : undefined}
                      />

                      {/* Animated Flow Dots along path */}
                      {isFlowActive && path.status !== 'paused' && (
                        <>
                          <circle r="4" fill={hasAI ? "#f472b6" : "#22d3ee"}>
                            <animateMotion
                              path={pathD}
                              dur={`${Math.max(1, 40 / path.eventsPerSec)}s`}
                              repeatCount="indefinite"
                            />
                          </circle>
                          <circle r="3" fill="#ffffff" opacity="0.8">
                            <animateMotion
                              path={pathD}
                              dur={`${Math.max(1, 40 / path.eventsPerSec)}s`}
                              begin="0.4s"
                              repeatCount="indefinite"
                            />
                          </circle>
                        </>
                      )}
                    </g>
                  );
                });
              })}
            </svg>

            {/* Cloud Provider Nodes */}
            {nodes.map((node) => {
              const pos = getNodePos(node.id);
              const IconComp = getIcon(node.iconName);
              const isSelected = selectedNodeId === node.id;
              const badgeClass = getProviderBadgeColor(node.provider);

              return (
                <div
                  key={node.id}
                  onClick={() => {
                    setSelectedNodeId(node.id);
                    onSelectNode(node.id);
                  }}
                  style={{ left: `${pos.x - 70}px`, top: `${pos.y - 40}px` }}
                  className={`absolute w-[140px] p-2.5 rounded-xl border transition-all cursor-pointer backdrop-blur-md z-20 ${
                    isSelected
                      ? 'bg-slate-900/95 border-indigo-500 shadow-xl shadow-indigo-500/20 scale-105'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:scale-102'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <div className="p-1.5 rounded-lg bg-slate-800 text-slate-200 border border-slate-700/80">
                      <IconComp className="w-4 h-4 text-cyan-400" />
                    </div>
                    <span className={`text-[9px] uppercase font-bold px-1.5 py-0.2 rounded border ${badgeClass}`}>
                      {node.provider}
                    </span>
                  </div>

                  <h3 className="text-xs font-semibold text-slate-100 truncate" title={node.name}>
                    {node.name}
                  </h3>
                  
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1 pt-1 border-t border-slate-800/80 font-mono">
                    <span className="flex items-center gap-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${node.status === 'active' ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
                      {node.latencyMs}ms
                    </span>
                    <span className="text-slate-300 font-semibold">
                      {(node.recordsProcessedToday / 1000000).toFixed(1)}M
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Legend */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-2 border-t border-slate-800/80">
            <span className="text-[11px] font-mono text-slate-400">
              Click any node or Echo Path line to inspect routing properties & active YGeni rules.
            </span>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono text-[10px]">
                Global Anycast Routing Active
              </span>
            </div>
          </div>
        </div>

        {/* Node & Path Inspector Drawer Side Panel */}
        <div className="lg:col-span-4 space-y-4">
          {/* Selected Node Details Card */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{activeNode.name}</h3>
                  <p className="text-xs text-slate-400 font-mono">{activeNode.region}</p>
                </div>
              </div>
              <span className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded border ${getProviderBadgeColor(activeNode.provider)}`}>
                {activeNode.provider}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[11px] block mb-0.5">Service Type</span>
                <span className="text-slate-200 font-semibold">{activeNode.serviceType}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[11px] block mb-0.5">Node Latency</span>
                <span className="text-emerald-400 font-mono font-bold text-sm">{activeNode.latencyMs} ms</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[11px] block mb-0.5">Records Today</span>
                <span className="text-cyan-400 font-mono font-bold text-sm">{activeNode.recordsProcessedToday.toLocaleString()}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[11px] block mb-0.5">Ingress / Egress</span>
                <span className="text-purple-400 font-mono font-bold text-xs">{activeNode.ingressGb} GB / {activeNode.egressGb} GB</span>
              </div>
            </div>

            <div className="pt-2">
              <h4 className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Connected Echo Paths ({echoPaths.filter(p => p.sourceNodeId === activeNode.id || p.targetNodeIds.includes(activeNode.id)).length})
              </h4>
              <div className="space-y-2">
                {echoPaths
                  .filter(p => p.sourceNodeId === activeNode.id || p.targetNodeIds.includes(activeNode.id))
                  .map(p => (
                    <div
                      key={p.id}
                      onClick={() => setSelectedPathId(p.id)}
                      className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                        selectedPathId === p.id
                          ? 'bg-indigo-950/60 border-indigo-500 text-white'
                          : 'bg-slate-950 border-slate-800/80 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-xs truncate max-w-[180px]">{p.name}</span>
                        <span className="text-[10px] font-mono text-cyan-400">{p.eventsPerSec} evt/s</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>Mode: {p.syncMode}</span>
                        {p.yGeniTransformEnabled && (
                          <span className="text-purple-300 font-medium flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> YGeni Active
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Active Echo Path Rule Inspector */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Echo Path Routing Details
              </h3>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
                activePath.status === 'running' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}>
                {activePath.status.toUpperCase()}
              </span>
            </div>

            <p className="text-xs font-semibold text-slate-200">{activePath.name}</p>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-400 py-1 border-b border-slate-800/60">
                <span>Conflict Resolution</span>
                <span className="text-purple-300 font-mono font-medium">{activePath.conflictPolicy}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400 py-1 border-b border-slate-800/60">
                <span>Avg Latency</span>
                <span className="text-emerald-400 font-mono font-medium">{activePath.avgLatencyMs} ms</span>
              </div>
              <div className="flex items-center justify-between text-slate-400 py-1 border-b border-slate-800/60">
                <span>Transformed Total</span>
                <span className="text-cyan-400 font-mono font-medium">{activePath.dataTransformedCount.toLocaleString()} records</span>
              </div>
            </div>

            {activePath.filters.length > 0 && (
              <div className="pt-1">
                <span className="text-[11px] font-semibold text-slate-400 block mb-1">Path Filters:</span>
                <div className="space-y-1">
                  {activePath.filters.map((f, i) => (
                    <div key={i} className="text-[11px] font-mono bg-slate-950 px-2 py-1 rounded text-cyan-300 border border-slate-800">
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
