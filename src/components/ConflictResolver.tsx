import React, { useState } from 'react';
import { CrossCloudConflict } from '../types';
import { ShieldCheck, Sparkles, Check, AlertTriangle, ArrowRight, RefreshCw, FileDiff, Zap, HelpCircle } from 'lucide-react';

interface ConflictResolverProps {
  conflicts: CrossCloudConflict[];
  onResolveConflict: (conflictId: string, resolvedData: Record<string, any>) => void;
}

export const ConflictResolver: React.FC<ConflictResolverProps> = ({
  conflicts,
  onResolveConflict
}) => {
  const [selectedConflictId, setSelectedConflictId] = useState<string>(conflicts[0]?.id || 'conf-801');
  const [isAiResolving, setIsAiResolving] = useState(false);
  const [aiCustomSolution, setAiCustomSolution] = useState<any | null>(null);

  const activeConflict = conflicts.find(c => c.id === selectedConflictId) || conflicts[0];

  const handleTestAiMerge = async () => {
    if (!activeConflict) return;
    setIsAiResolving(true);
    setAiCustomSolution(null);
    try {
      const res = await fetch('/api/ygeni/resolve-conflict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recordId: activeConflict.recordId,
          sourceNodeName: activeConflict.sourceVersion.nodeId,
          sourceRecord: activeConflict.sourceVersion.data,
          targetNodeName: activeConflict.targetVersion.nodeId,
          targetRecord: activeConflict.targetVersion.data,
          conflictContext: `Entity: ${activeConflict.entityName}`
        })
      });

      const data = await res.json();
      if (data.resolvedData) {
        setAiCustomSolution(data);
      }
    } catch (e) {
      console.error('Failed to trigger AI resolution:', e);
    } finally {
      setIsAiResolving(false);
    }
  };

  const currentRecommendation = aiCustomSolution || activeConflict?.aiRecommendation;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" /> Multi-Cloud Conflict Resolution Center
            <span className="text-xs font-mono font-normal bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded border border-amber-500/30">
              {conflicts.filter(c => c.status === 'pending').length} Pending Conflicts
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            YGeni resolves concurrent cross-cloud mutations using semantic CRDT logic, domain invariants, and mathematical delta merging.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {conflicts.map(c => (
            <button
              key={c.id}
              onClick={() => {
                setSelectedConflictId(c.id);
                setAiCustomSolution(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all ${
                selectedConflictId === c.id
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                  : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              {c.id} ({c.status})
            </button>
          ))}
        </div>
      </div>

      {activeConflict ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Side-by-Side Version Diff */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block">
                  CONFLICT ID: {activeConflict.id} • DETECTED {activeConflict.detectedAt}
                </span>
                <h3 className="text-sm font-bold text-white">{activeConflict.entityName}</h3>
              </div>
              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs px-2.5 py-0.5 rounded-full font-mono">
                Record ID: {activeConflict.recordId}
              </span>
            </div>

            {/* Side-by-Side Comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Source Version */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono border-b border-slate-800/80 pb-2">
                  <span className="text-cyan-400 font-bold">Node A (Azure Cosmos)</span>
                  <span className="text-slate-500 text-[10px]">Version A</span>
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  Timestamp: {activeConflict.sourceVersion.timestamp}
                </div>
                <pre className="bg-slate-900/90 p-3 rounded-lg text-cyan-300 font-mono text-[11px] overflow-x-auto leading-relaxed border border-slate-800">
                  {JSON.stringify(activeConflict.sourceVersion.data, null, 2)}
                </pre>
              </div>

              {/* Target Version */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono border-b border-slate-800/80 pb-2">
                  <span className="text-orange-400 font-bold">Node B (Cloudflare Edge)</span>
                  <span className="text-slate-500 text-[10px]">Version B</span>
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  Timestamp: {activeConflict.targetVersion.timestamp}
                </div>
                <pre className="bg-slate-900/90 p-3 rounded-lg text-orange-300 font-mono text-[11px] overflow-x-auto leading-relaxed border border-slate-800">
                  {JSON.stringify(activeConflict.targetVersion.data, null, 2)}
                </pre>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleTestAiMerge}
                disabled={isAiResolving}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Sparkles className={`w-4 h-4 ${isAiResolving ? 'animate-spin' : ''}`} />
                {isAiResolving ? 'Running YGeni AI Semantic Resolver...' : 'Re-Evaluate with YGeni AI Engine'}
              </button>
            </div>
          </div>

          {/* Right Column: AI Resolution Proposal */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" /> YGeni Recommended Merge Strategy
              </h3>
              <span className="bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-mono px-2 py-0.5 rounded font-bold">
                {currentRecommendation ? `${Math.round((currentRecommendation.confidence || 0.98) * 100)}% Confidence` : 'AI Ready'}
              </span>
            </div>

            {currentRecommendation && (
              <div className="space-y-4">
                <div className="bg-purple-950/40 border border-purple-500/30 p-3.5 rounded-xl text-xs text-purple-200 space-y-1">
                  <span className="font-bold flex items-center gap-1.5 text-purple-300">
                    <Zap className="w-3.5 h-3.5" /> Strategy: {currentRecommendation.strategy}
                  </span>
                  <p className="text-[11px] leading-relaxed text-purple-200/90 font-sans">
                    {currentRecommendation.explanation}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300 block">
                    Synthesized Resolved Record (Zero Loss Payload)
                  </label>
                  <pre className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-emerald-300 text-[11px] overflow-x-auto leading-relaxed shadow-inner">
                    {JSON.stringify(currentRecommendation.resolvedData, null, 2)}
                  </pre>
                </div>

                <button
                  onClick={() => onResolveConflict(activeConflict.id, currentRecommendation.resolvedData)}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" /> Apply YGeni AI Resolution across Echo Paths
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
          No conflicts detected across active cloud streams.
        </div>
      )}
    </div>
  );
};
