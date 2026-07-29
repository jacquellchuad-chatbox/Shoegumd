export type CloudProvider = 'aws' | 'gcp' | 'azure' | 'cloudflare' | 'snowflake' | 'kafka';

export interface CloudNode {
  id: string;
  name: string;
  provider: CloudProvider;
  region: string;
  serviceType: string; // e.g., 'DynamoDB', 'BigQuery', 'CosmosDB', 'R2 Storage', 'Snowflake DW', 'Kafka Cluster'
  status: 'active' | 'degraded' | 'syncing' | 'offline';
  latencyMs: number;
  recordsProcessedToday: number;
  egressGb: number;
  ingressGb: number;
  iconName: string;
}

export type SyncMode = 'realtime_stream' | 'delta_microbatch' | 'event_driven' | 'bidirectional_mesh';
export type ConflictPolicy = 'ygeni_ai_semantic' | 'last_write_wins' | 'source_authoritative' | 'manual_review';

export interface EchoPath {
  id: string;
  name: string;
  sourceNodeId: string;
  targetNodeIds: string[];
  syncMode: SyncMode;
  status: 'running' | 'paused' | 'error' | 'syncing';
  conflictPolicy: ConflictPolicy;
  eventsPerSec: number;
  avgLatencyMs: number;
  dataTransformedCount: number;
  lastSyncTime: string;
  filters: string[];
  yGeniTransformEnabled: boolean;
  yGeniRuleId?: string;
}

export interface YGeniMappingRule {
  id: string;
  title: string;
  sourceSchemaName: string;
  targetSchemaName: string;
  confidenceScore: number; // e.g. 0.98
  fieldMappings: {
    sourceField: string;
    targetField: string;
    transformation: string;
    dataType: string;
    confidence: number;
  }[];
  aiTransformCode: string;
  semanticNotes: string;
  createdAt: string;
}

export interface CrossCloudConflict {
  id: string;
  echoPathId: string;
  recordId: string;
  entityName: string;
  detectedAt: string;
  status: 'pending' | 'resolved' | 'ignored';
  sourceVersion: {
    nodeId: string;
    timestamp: string;
    data: Record<string, any>;
  };
  targetVersion: {
    nodeId: string;
    timestamp: string;
    data: Record<string, any>;
  };
  aiRecommendation?: {
    resolvedData: Record<string, any>;
    strategy: string;
    confidence: number;
    explanation: string;
  };
}

export interface SyncEventLog {
  id: string;
  timestamp: string;
  echoPathId: string;
  echoPathName: string;
  sourceNode: string;
  targetNode: string;
  eventType: 'SYNC_SUCCESS' | 'TRANSFORM_APPLIED' | 'CONFLICT_DETECTED' | 'LATENCY_SPIKE' | 'SCHEMA_DRIFT';
  recordsCount: number;
  latencyMs: number;
  details: string;
}

export interface SystemStats {
  activeEchoPaths: number;
  totalRecordsSyncedToday: number;
  globalAvgLatencyMs: number;
  yGeniAutoResolvedConflicts: number;
  dataIngressedGb: number;
  dataEgressedGb: number;
  connectedCloudCount: number;
  healthPercentage: number;
}
