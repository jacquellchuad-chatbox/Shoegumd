import React, { useState } from 'react';
import {
  INITIAL_CLOUD_NODES,
  INITIAL_ECHO_PATHS,
  INITIAL_YGENI_RULES,
  INITIAL_CONFLICTS,
  INITIAL_EVENT_LOGS,
  INITIAL_SYSTEM_STATS
} from './data/mockData';
import { CloudNode, EchoPath, YGeniMappingRule, CrossCloudConflict, SyncEventLog, SystemStats } from './types';
import { Navbar } from './components/Navbar';
import { TopologyCanvas } from './components/TopologyCanvas';
import { EchoPathsManager } from './components/EchoPathsManager';
import { YGeniStudio } from './components/YGeniStudio';
import { ConflictResolver } from './components/ConflictResolver';
import { CloudConnectors } from './components/CloudConnectors';
import { LiveSyncMonitor } from './components/LiveSyncMonitor';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('topology');
  const [nodes, setNodes] = useState<CloudNode[]>(INITIAL_CLOUD_NODES);
  const [echoPaths, setEchoPaths] = useState<EchoPath[]>(INITIAL_ECHO_PATHS);
  const [yGeniRules, setYGeniRules] = useState<YGeniMappingRule[]>(INITIAL_YGENI_RULES);
  const [conflicts, setConflicts] = useState<CrossCloudConflict[]>(INITIAL_CONFLICTS);
  const [eventLogs, setEventLogs] = useState<SyncEventLog[]>(INITIAL_EVENT_LOGS);
  const [stats, setStats] = useState<SystemStats>(INITIAL_SYSTEM_STATS);
  const [isSimulating, setIsSimulating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Trigger Live Data Sync Simulation Pass
  const handleRunSimulation = () => {
    setIsSimulating(true);
    setTimeout(() => {
      const addedRecords = Math.floor(Math.random() * 25000) + 5000;
      const nowStr = new Date().toLocaleTimeString();

      // Update paths metrics
      setEchoPaths(prev => prev.map(p => {
        if (p.status === 'running' || p.status === 'syncing') {
          return {
            ...p,
            dataTransformedCount: p.dataTransformedCount + Math.floor(addedRecords / prev.length),
            lastSyncTime: 'Just now',
            avgLatencyMs: Math.max(8, p.avgLatencyMs + (Math.random() * 4 - 2))
          };
        }
        return p;
      }));

      // Update nodes metrics
      setNodes(prev => prev.map(n => ({
        ...n,
        recordsProcessedToday: n.recordsProcessedToday + Math.floor(addedRecords / prev.length),
        ingressGb: Number((n.ingressGb + 0.4).toFixed(1)),
        egressGb: Number((n.egressGb + 0.3).toFixed(1))
      })));

      // Add fresh log
      const newLog: SyncEventLog = {
        id: `log-${Date.now()}`,
        timestamp: nowStr,
        echoPathId: 'ep-01',
        echoPathName: 'Customer Events Sync Pass',
        sourceNode: 'AWS DynamoDB',
        targetNode: 'GCP BigQuery & Cloudflare',
        eventType: 'SYNC_SUCCESS',
        recordsCount: addedRecords,
        latencyMs: 12,
        details: `Replicated ${addedRecords.toLocaleString()} records across multi-cloud streams. YGeni AI transformation score: 100%.`
      };

      setEventLogs(prev => [newLog, ...prev]);

      // Update stats
      setStats(prev => ({
        ...prev,
        totalRecordsSyncedToday: prev.totalRecordsSyncedToday + addedRecords,
        dataIngressedGb: Number((prev.dataIngressedGb + 1.2).toFixed(1)),
        dataEgressedGb: Number((prev.dataEgressedGb + 0.9).toFixed(1))
      }));

      setIsSimulating(false);
      showToast(`⚡ Echo Paths Sync Pass Complete! Replicated ${addedRecords.toLocaleString()} records across cloud targets.`);
    }, 1200);
  };

  // Toggle Echo Path Active State
  const handleTogglePathStatus = (pathId: string) => {
    setEchoPaths(prev => prev.map(p => {
      if (p.id === pathId) {
        const nextStatus = (p.status === 'running' || p.status === 'syncing') ? 'paused' : 'running';
        showToast(`Pipeline "${p.name}" status changed to ${nextStatus.toUpperCase()}`);
        return { ...p, status: nextStatus };
      }
      return p;
    }));
  };

  // Create Echo Path
  const handleCreatePath = (newPath: EchoPath) => {
    setEchoPaths(prev => [newPath, ...prev]);
    setStats(prev => ({ ...prev, activeEchoPaths: prev.activeEchoPaths + 1 }));
    showToast(`✨ Echo Path "${newPath.name}" successfully deployed and active!`);
  };

  // Delete Echo Path
  const handleDeletePath = (pathId: string) => {
    setEchoPaths(prev => prev.filter(p => p.id !== pathId));
    setStats(prev => ({ ...prev, activeEchoPaths: Math.max(0, prev.activeEchoPaths - 1) }));
    showToast(`Echo Path removed.`);
  };

  // Save YGeni Mapping Rule
  const handleSaveYGeniRule = (newRule: YGeniMappingRule) => {
    setYGeniRules(prev => [newRule, ...prev]);
    showToast(`🤖 YGeni AI Rule "${newRule.title}" saved to transformation registry.`);
  };

  // Resolve Cross-Cloud Conflict
  const handleResolveConflict = (conflictId: string, resolvedData: Record<string, any>) => {
    setConflicts(prev => prev.map(c => {
      if (c.id === conflictId) {
        return { ...c, status: 'resolved' };
      }
      return c;
    }));

    setStats(prev => ({
      ...prev,
      yGeniAutoResolvedConflicts: prev.yGeniAutoResolvedConflicts + 1
    }));

    showToast(`🛡️ Conflict ${conflictId} resolved via YGeni AI Semantic Merge!`);
  };

  // Test Node Connection Ping
  const handlePingNode = (nodeId: string) => {
    setNodes(prev => prev.map(n => {
      if (n.id === nodeId) {
        const newLatency = Math.floor(Math.random() * 12) + 6;
        return { ...n, latencyMs: newLatency };
      }
      return n;
    }));
    showToast(`Latency benchmark updated for cloud node.`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white flex flex-col justify-between">
      <div>
        {/* Navigation Header */}
        <Navbar
          stats={stats}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onRunSimulation={handleRunSimulation}
          isSimulating={isSimulating}
        />

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 py-6">
          {activeTab === 'topology' && (
            <TopologyCanvas
              nodes={nodes}
              echoPaths={echoPaths}
              onSelectPath={(id) => {
                setActiveTab('echo-paths');
              }}
              onSelectNode={(id) => {
                // handle node selection
              }}
            />
          )}

          {activeTab === 'echo-paths' && (
            <EchoPathsManager
              paths={echoPaths}
              nodes={nodes}
              onTogglePathStatus={handleTogglePathStatus}
              onCreatePath={handleCreatePath}
              onDeletePath={handleDeletePath}
            />
          )}

          {activeTab === 'ygeni-studio' && (
            <YGeniStudio
              rules={yGeniRules}
              onSaveRule={handleSaveYGeniRule}
            />
          )}

          {activeTab === 'conflicts' && (
            <ConflictResolver
              conflicts={conflicts}
              onResolveConflict={handleResolveConflict}
            />
          )}

          {activeTab === 'connectors' && (
            <CloudConnectors
              nodes={nodes}
              onPingNode={handlePingNode}
            />
          )}

          {activeTab === 'monitor' && (
            <LiveSyncMonitor
              logs={eventLogs}
              onTriggerEventPass={handleRunSimulation}
            />
          )}
        </main>
      </div>

      {/* Floating Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-indigo-500 text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-2xl shadow-indigo-500/20 flex items-center gap-2 animate-bounce">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 px-4 text-center text-xs text-slate-400 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 EchoPaths × YGeni Engine. Multi-Cloud Data Synchronization Platform.</p>
          <div className="flex items-center gap-4 text-slate-400 font-mono text-[11px]">
            <span>AWS • GCP • Azure • Cloudflare • Snowflake • Kafka</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
