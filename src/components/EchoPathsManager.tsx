import React, { useState } from 'react';
import { EchoPath, CloudNode, SyncMode, ConflictPolicy } from '../types';
import { Layers, Plus, Play, Pause, Sparkles, Filter, Shield, Zap, ArrowRight, RefreshCw, CheckCircle2, AlertTriangle, Settings2, Trash2 } from 'lucide-react';

interface EchoPathsManagerProps {
  paths: EchoPath[];
  nodes: CloudNode[];
  onTogglePathStatus: (pathId: string) => void;
  onCreatePath: (newPath: EchoPath) => void;
  onDeletePath: (pathId: string) => void;
}

export const EchoPathsManager: React.FC<EchoPathsManagerProps> = ({
  paths,
  nodes,
  onTogglePathStatus,
  onCreatePath,
  onDeletePath
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New Path Form State
  const [pathName, setPathName] = useState('');
  const [sourceNodeId, setSourceNodeId] = useState(nodes[0]?.id || '');
  const [targetNodeIds, setTargetNodeIds] = useState<string[]>([nodes[1]?.id || '']);
  const [syncMode, setSyncMode] = useState<SyncMode>('realtime_stream');
  const [conflictPolicy, setConflictPolicy] = useState<ConflictPolicy>('ygeni_ai_semantic');
  const [filterInput, setFilterInput] = useState('status == "ACTIVE"');
  const [enableYGeni, setEnableYGeni] = useState(true);

  // AI Architect State
  const [aiRequirement, setAiRequirement] = useState('');
  const [isGeneratingAiPath, setIsGeneratingAiPath] = useState(false);

  const getNodeName = (id: string) => {
    const node = nodes.find(n => n.id === id);
    return node ? `${node.name} (${node.provider.toUpperCase()})` : id;
  };

  const handleAiSuggestPath = async () => {
    if (!aiRequirement.trim()) return;
    setIsGeneratingAiPath(true);
    try {
      const sourceNode = nodes.find(n => n.id === sourceNodeId);
      const res = await fetch('/api/ygeni/suggest-echo-path', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requirementDescription: aiRequirement,
          sourceCloud: sourceNode?.provider,
          destinationClouds: targetNodeIds.map(tid => nodes.find(n => n.id === tid)?.provider)
        })
      });
      const data = await res.json();
      if (data.pathName) {
        setPathName(data.pathName);
      }
      if (data.suggestedSyncMode) {
        setSyncMode(data.suggestedSyncMode);
      }
      if (data.suggestedConflictPolicy) {
        setConflictPolicy(data.suggestedConflictPolicy);
      }
      if (data.recommendedFilters && Array.isArray(data.recommendedFilters)) {
        setFilterInput(data.recommendedFilters.join(', '));
      }
    } catch (e) {
      console.error('Failed to get AI Path suggestion:', e);
    } finally {
      setIsGeneratingAiPath(false);
    }
  };

  const handleSubmitNewPath = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pathName || !sourceNodeId || targetNodeIds.length === 0) return;

    const newPath: EchoPath = {
      id: `ep-${Date.now()}`,
      name: pathName,
      sourceNodeId,
      targetNodeIds,
      syncMode,
      status: 'running',
      conflictPolicy,
      eventsPerSec: Math.floor(Math.random() * 1200) + 300,
      avgLatencyMs: Math.floor(Math.random() * 15) + 8,
      dataTransformedCount: 0,
      lastSyncTime: 'Just created',
      filters: filterInput ? filterInput.split(',').map(s => s.trim()) : [],
      yGeniTransformEnabled: enableYGeni
    };

    onCreatePath(newPath);
    setShowCreateModal(false);
    // Reset form
    setPathName('');
    setAiRequirement('');
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" /> Echo Paths Pipeline Gateway
            <span className="text-xs font-mono font-normal bg-purple-500/20 text-purple-300 px-2.5 py-0.5 rounded border border-purple-500/30">
              {paths.length} Configured Pipelines
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Echo Paths govern cross-cloud replication streams, event propagation topologies, and automatic data state echoing.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all shadow-lg shadow-indigo-600/30 hover:shadow-indigo-500/40"
        >
          <Plus className="w-4 h-4" /> Create Echo Path
        </button>
      </div>

      {/* Pipeline Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {paths.map((path) => {
          const isRunning = path.status === 'running' || path.status === 'syncing';
          const sourceNode = nodes.find(n => n.id === path.sourceNodeId);

          return (
            <div
              key={path.id}
              className={`bg-slate-900 border rounded-2xl p-5 space-y-4 transition-all relative overflow-hidden ${
                isRunning ? 'border-slate-800 hover:border-slate-700' : 'border-amber-500/30 bg-slate-900/90'
              }`}
            >
              {/* Header Title & Status Badge */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block mb-1">
                    PATH ID: {path.id}
                  </span>
                  <h3 className="text-sm font-bold text-white">{path.name}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onTogglePathStatus(path.id)}
                    className={`p-1.5 rounded-lg border text-xs font-semibold transition-all ${
                      isRunning
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                        : 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
                    }`}
                    title={isRunning ? 'Pause Echo Stream' : 'Resume Echo Stream'}
                  >
                    {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => onDeletePath(path.id)}
                    className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-500/10 transition-all"
                    title="Delete Echo Path"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Source ➔ Targets Cloud Nodes Visualizer */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-2">
                <div className="flex items-center justify-between font-mono">
                  <div className="flex items-center gap-2 text-slate-200">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                    <span className="font-semibold">{sourceNode?.name || path.sourceNodeId}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-indigo-400" />
                  <div className="flex flex-wrap gap-1 text-slate-200 font-semibold">
                    {path.targetNodeIds.map(tid => {
                      const tnode = nodes.find(n => n.id === tid);
                      return (
                        <span key={tid} className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-purple-300">
                          {tnode?.name || tid}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                  <span className="text-[10px] text-slate-400 block mb-0.5">Throughput</span>
                  <span className="text-cyan-400 font-bold text-sm">{path.eventsPerSec} <span className="text-[10px] font-normal text-slate-400">evt/s</span></span>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                  <span className="text-[10px] text-slate-400 block mb-0.5">Avg Latency</span>
                  <span className="text-emerald-400 font-bold text-sm">{path.avgLatencyMs} <span className="text-[10px] font-normal text-slate-400">ms</span></span>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                  <span className="text-[10px] text-slate-400 block mb-0.5">Transformed</span>
                  <span className="text-purple-400 font-bold text-sm">{(path.dataTransformedCount / 1000).toFixed(1)}k</span>
                </div>
              </div>

              {/* Features & Policies Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300 text-[11px] font-mono">
                    Mode: {path.syncMode}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300 text-[11px] font-mono">
                    Conflict: {path.conflictPolicy}
                  </span>
                </div>

                {path.yGeniTransformEnabled && (
                  <span className="flex items-center gap-1.5 text-purple-300 bg-purple-500/10 border border-purple-500/30 px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
                    <Sparkles className="w-3.5 h-3.5" /> YGeni AI Active
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Create New Echo Path */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl p-6 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-indigo-400" /> Create New Echo Path Pipeline
                </h3>
                <p className="text-xs text-slate-400">
                  Configure source and target cloud endpoints, sync modes, and optional YGeni AI rules.
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white text-lg font-bold px-2"
              >
                ✕
              </button>
            </div>

            {/* AI Assistant Recommender Box */}
            <div className="bg-gradient-to-r from-purple-950/50 via-slate-950 to-indigo-950/50 p-4 rounded-xl border border-purple-500/30 space-y-3">
              <label className="text-xs font-semibold text-purple-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
                YGeni AI Path Architect
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={aiRequirement}
                  onChange={(e) => setAiRequirement(e.target.value)}
                  placeholder="e.g. Replicate user checkouts from AWS DynamoDB to GCP BigQuery & Snowflake with sub-15ms latency"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={handleAiSuggestPath}
                  disabled={isGeneratingAiPath || !aiRequirement.trim()}
                  className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs whitespace-nowrap transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingAiPath ? 'animate-spin' : ''}`} />
                  {isGeneratingAiPath ? 'Synthesizing...' : 'AI Architect'}
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmitNewPath} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Pipeline Name</label>
                <input
                  type="text"
                  required
                  value={pathName}
                  onChange={(e) => setPathName(e.target.value)}
                  placeholder="e.g. Payments Stream: AWS DynamoDB ➔ Snowflake DW"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Source Cloud Node</label>
                  <select
                    value={sourceNodeId}
                    onChange={(e) => setSourceNodeId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  >
                    {nodes.map((node) => (
                      <option key={node.id} value={node.id}>
                        {node.name} ({node.provider.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Target Cloud Node(s)</label>
                  <select
                    multiple
                    value={targetNodeIds}
                    onChange={(e) => {
                      const options = Array.from(e.target.selectedOptions).map((option) => (option as HTMLOptionElement).value);
                      setTargetNodeIds(options);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 min-h-[80px]"
                  >
                    {nodes
                      .filter(n => n.id !== sourceNodeId)
                      .map((node) => (
                        <option key={node.id} value={node.id}>
                          {node.name} ({node.provider.toUpperCase()})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Sync Mode</label>
                  <select
                    value={syncMode}
                    onChange={(e) => setSyncMode(e.target.value as SyncMode)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="realtime_stream">Real-Time Stream (Sub-20ms)</option>
                    <option value="delta_microbatch">Delta Micro-Batch (1s interval)</option>
                    <option value="event_driven">Event-Driven Trigger</option>
                    <option value="bidirectional_mesh">Bi-Directional Mesh Sync</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Conflict Policy</label>
                  <select
                    value={conflictPolicy}
                    onChange={(e) => setConflictPolicy(e.target.value as ConflictPolicy)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="ygeni_ai_semantic">YGeni AI Semantic CRDT Merge</option>
                    <option value="last_write_wins">Last Write Wins (LWW)</option>
                    <option value="source_authoritative">Source Node Authoritative</option>
                    <option value="manual_review">Manual Review Queue</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Replication Filter Criteria</label>
                <input
                  type="text"
                  value={filterInput}
                  onChange={(e) => setFilterInput(e.target.value)}
                  placeholder="e.g. status == 'ACTIVE', region == 'us-east-1'"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white font-mono placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="enableYGeni"
                  checked={enableYGeni}
                  onChange={(e) => setEnableYGeni(e.target.checked)}
                  className="rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 bg-slate-950 w-4 h-4"
                />
                <label htmlFor="enableYGeni" className="text-slate-200 font-semibold cursor-pointer flex items-center gap-1.5">
                  Enable YGeni AI Real-Time Schema Auto-Transformation
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30"
                >
                  Deploy Echo Path
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
