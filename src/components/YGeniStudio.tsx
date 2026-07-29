import React, { useState } from 'react';
import { YGeniMappingRule } from '../types';
import { Cpu, Sparkles, Code2, ArrowRight, CheckCircle2, Copy, FileCode, Wand2, RefreshCw, AlertCircle, Layers } from 'lucide-react';

interface YGeniStudioProps {
  rules: YGeniMappingRule[];
  onSaveRule: (rule: YGeniMappingRule) => void;
}

export const YGeniStudio: React.FC<YGeniStudioProps> = ({
  rules,
  onSaveRule
}) => {
  const [activeRuleId, setActiveRuleId] = useState<string>(rules[0]?.id || 'rule-01');

  // Interactive Synthesizer State
  const [sourceSchemaInput, setSourceSchemaInput] = useState(`{\n  "user_id": { "S": "USR-88102" },\n  "created_at": { "N": "1785230400000" },\n  "metadata": {\n    "M": {\n      "account_tier": { "S": "enterprise_platinum" },\n      "region": { "S": "us-east-1" }\n    }\n  }\n}`);
  const [targetSchemaInput, setTargetSchemaInput] = useState(`CREATE TABLE customer_analytics (\n  customer_id STRING NOT NULL,\n  signup_timestamp TIMESTAMP,\n  subscription_tier STRING,\n  region_code STRING\n);`);

  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthesizedRule, setSynthesizedRule] = useState<YGeniMappingRule | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const activeRule = synthesizedRule || rules.find(r => r.id === activeRuleId) || rules[0];

  const handleSynthesizeMapping = async () => {
    setIsSynthesizing(true);
    setSynthesizedRule(null);
    try {
      const res = await fetch('/api/ygeni/generate-mapping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceSchema: sourceSchemaInput,
          targetSchema: targetSchemaInput
        })
      });

      const data = await res.json();

      if (data.title) {
        const newRule: YGeniMappingRule = {
          id: `rule-${Date.now()}`,
          title: data.title,
          sourceSchemaName: 'Custom Source Schema',
          targetSchemaName: 'Custom Target Schema',
          confidenceScore: data.confidenceScore || 0.98,
          fieldMappings: data.fieldMappings || [],
          aiTransformCode: data.aiTransformCode || '// Transform function',
          semanticNotes: data.semanticNotes || 'Synthesized by YGeni AI Engine.',
          createdAt: new Date().toISOString()
        };
        setSynthesizedRule(newRule);
        onSaveRule(newRule);
      }
    } catch (e) {
      console.error('Failed to generate YGeni AI mapping:', e);
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleCopyCode = () => {
    if (activeRule?.aiTransformCode) {
      navigator.clipboard.writeText(activeRule.aiTransformCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-purple-400" /> YGeni AI Schema Transformation Studio
            <span className="text-xs font-mono font-normal bg-purple-500/20 text-purple-300 px-2.5 py-0.5 rounded border border-purple-500/30">
              Gemini 3.6 Flash Engine
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            YGeni analyzes heterogeneous multi-cloud schemas, resolves schema drift, and generates zero-loss inline transform functions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400">Rules Library:</span>
          <select
            value={activeRuleId}
            onChange={(e) => {
              setActiveRuleId(e.target.value);
              setSynthesizedRule(null);
            }}
            className="bg-slate-950 border border-slate-800 text-white text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:border-purple-500"
          >
            {rules.map((rule) => (
              <option key={rule.id} value={rule.id}>
                {rule.title} ({Math.round(rule.confidenceScore * 100)}% match)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Studio Workbench Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Interactive Input & Synthesizer */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-cyan-400" /> Live AI Schema Synthesizer
            </h3>
            <span className="text-[11px] text-slate-400 font-mono">Paste or edit schemas</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1 flex items-center justify-between">
                <span>Source Schema / Sample JSON</span>
                <span className="text-[10px] text-cyan-400 font-mono">AWS / Azure / Kafka</span>
              </label>
              <textarea
                rows={5}
                value={sourceSchemaInput}
                onChange={(e) => setSourceSchemaInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-cyan-300 text-[11px] focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1 flex items-center justify-between">
                <span>Target Schema / DDL</span>
                <span className="text-[10px] text-purple-400 font-mono">BigQuery / Snowflake</span>
              </label>
              <textarea
                rows={5}
                value={targetSchemaInput}
                onChange={(e) => setTargetSchemaInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-purple-300 text-[11px] focus:outline-none focus:border-purple-500"
              />
            </div>

            <button
              onClick={handleSynthesizeMapping}
              disabled={isSynthesizing}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${isSynthesizing ? 'animate-spin' : ''}`} />
              {isSynthesizing ? 'Synthesizing YGeni AI Mapping...' : 'Synthesize YGeni AI Mapping'}
            </button>
          </div>
        </div>

        {/* Right Side: Active Mapping Rule Output & Code Preview */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
          {/* Rule Title & Confidence */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <span className="text-[10px] font-mono text-purple-400 uppercase tracking-wider block mb-1">
                YGeni RULE ID: {activeRule?.id}
              </span>
              <h3 className="text-base font-bold text-white">{activeRule?.title}</h3>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-3 py-1 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {Math.round((activeRule?.confidenceScore || 0.98) * 100)}% AI Match Score
              </div>
            </div>
          </div>

          {/* Semantic Notes Box */}
          <div className="bg-purple-950/40 border border-purple-500/30 p-3.5 rounded-xl text-xs text-purple-200 space-y-1">
            <span className="font-bold flex items-center gap-1.5 text-purple-300">
              <Sparkles className="w-3.5 h-3.5" /> YGeni AI Semantic Rationale
            </span>
            <p className="text-[11px] leading-relaxed text-purple-200/90 font-sans">
              {activeRule?.semanticNotes}
            </p>
          </div>

          {/* Field-by-Field Alignment Table */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-300 flex items-center justify-between">
              <span>Synthesized Field Alignment Map</span>
              <span className="text-[11px] font-mono text-slate-500">{activeRule?.fieldMappings?.length || 0} fields aligned</span>
            </h4>

            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800 text-[11px]">
                  <tr>
                    <th className="p-2.5">Source Field</th>
                    <th className="p-2.5">Transformation Applied</th>
                    <th className="p-2.5">Target Field</th>
                    <th className="p-2.5">Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {activeRule?.fieldMappings?.map((fm, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/50">
                      <td className="p-2.5 text-cyan-400 font-semibold">{fm.sourceField}</td>
                      <td className="p-2.5 text-slate-300 text-[11px] font-sans">{fm.transformation}</td>
                      <td className="p-2.5 text-purple-400 font-semibold">{fm.targetField}</td>
                      <td className="p-2.5 text-amber-400 text-[10px]">{fm.dataType}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Generated Code Display */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <FileCode className="w-4 h-4 text-indigo-400" /> Executable YGeni Pipeline Transformer
              </h4>

              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-[11px] border border-slate-700 transition-all"
              >
                {copiedCode ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Code
                  </>
                )}
              </button>
            </div>

            <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-cyan-300 text-[11px] overflow-x-auto leading-relaxed shadow-inner">
              {activeRule?.aiTransformCode}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
