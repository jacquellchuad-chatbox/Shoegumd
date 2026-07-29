import { CloudNode, EchoPath, YGeniMappingRule, CrossCloudConflict, SyncEventLog, SystemStats } from '../types';

export const INITIAL_CLOUD_NODES: CloudNode[] = [
  {
    id: 'node-aws-dynamo',
    name: 'AWS DynamoDB Main Cluster',
    provider: 'aws',
    region: 'us-east-1 (N. Virginia)',
    serviceType: 'DynamoDB NoSQL',
    status: 'active',
    latencyMs: 14,
    recordsProcessedToday: 4820190,
    egressGb: 142.5,
    ingressGb: 98.2,
    iconName: 'Database'
  },
  {
    id: 'node-gcp-bigquery',
    name: 'GCP BigQuery Analytics Core',
    provider: 'gcp',
    region: 'us-central1 (Iowa)',
    serviceType: 'BigQuery Data Warehouse',
    status: 'active',
    latencyMs: 18,
    recordsProcessedToday: 8910400,
    egressGb: 310.8,
    ingressGb: 412.0,
    iconName: 'BarChart3'
  },
  {
    id: 'node-azure-cosmos',
    name: 'Azure Cosmos DB Global Store',
    provider: 'azure',
    region: 'eastus2 (Virginia)',
    serviceType: 'Cosmos DB Multi-Region',
    status: 'active',
    latencyMs: 22,
    recordsProcessedToday: 3102400,
    egressGb: 88.4,
    ingressGb: 104.1,
    iconName: 'Server'
  },
  {
    id: 'node-cloudflare-r2',
    name: 'Cloudflare R2 Edge Stream',
    provider: 'cloudflare',
    region: 'Global Anycast Edge',
    serviceType: 'R2 Object & KV Engine',
    status: 'syncing',
    latencyMs: 8,
    recordsProcessedToday: 12400500,
    egressGb: 520.1,
    ingressGb: 610.4,
    iconName: 'Globe'
  },
  {
    id: 'node-snowflake-dw',
    name: 'Snowflake Enterprise Vault',
    provider: 'snowflake',
    region: 'aws-us-east-1',
    serviceType: 'Snowflake Cloud Data Cloud',
    status: 'active',
    latencyMs: 26,
    recordsProcessedToday: 1950200,
    egressGb: 45.2,
    ingressGb: 289.6,
    iconName: 'Boxes'
  },
  {
    id: 'node-kafka-cluster',
    name: 'Confluent Kafka Streaming Mesh',
    provider: 'kafka',
    region: 'Multi-Cloud Transit',
    serviceType: 'Apache Kafka Event Bus',
    status: 'active',
    latencyMs: 6,
    recordsProcessedToday: 24190800,
    egressGb: 890.0,
    ingressGb: 890.0,
    iconName: 'Zap'
  }
];

export const INITIAL_ECHO_PATHS: EchoPath[] = [
  {
    id: 'ep-01',
    name: 'Customer Events: AWS DynamoDB ➔ GCP BigQuery Analytics',
    sourceNodeId: 'node-aws-dynamo',
    targetNodeIds: ['node-gcp-bigquery'],
    syncMode: 'realtime_stream',
    status: 'running',
    conflictPolicy: 'ygeni_ai_semantic',
    eventsPerSec: 1450,
    avgLatencyMs: 16,
    dataTransformedCount: 3890210,
    lastSyncTime: '2 seconds ago',
    filters: ['event_type IN ("user_signup", "checkout", "profile_update")', 'region == "us-global"'],
    yGeniTransformEnabled: true,
    yGeniRuleId: 'rule-01'
  },
  {
    id: 'ep-02',
    name: 'Global Inventory Mesh: Azure Cosmos DB ↔ Cloudflare R2 Edge',
    sourceNodeId: 'node-azure-cosmos',
    targetNodeIds: ['node-cloudflare-r2'],
    syncMode: 'bidirectional_mesh',
    status: 'syncing',
    conflictPolicy: 'ygeni_ai_semantic',
    eventsPerSec: 2890,
    avgLatencyMs: 11,
    dataTransformedCount: 8402190,
    lastSyncTime: 'Just now',
    filters: ['stock_level > 0', 'is_active == true'],
    yGeniTransformEnabled: true,
    yGeniRuleId: 'rule-02'
  },
  {
    id: 'ep-03',
    name: 'Financial Audit Vault: Kafka Stream ➔ Snowflake DW',
    sourceNodeId: 'node-kafka-cluster',
    targetNodeIds: ['node-snowflake-dw', 'node-gcp-bigquery'],
    syncMode: 'delta_microbatch',
    status: 'running',
    conflictPolicy: 'last_write_wins',
    eventsPerSec: 820,
    avgLatencyMs: 28,
    dataTransformedCount: 1420900,
    lastSyncTime: '15 seconds ago',
    filters: ['transaction_amount >= 0.01', 'audit_verified == true'],
    yGeniTransformEnabled: true,
    yGeniRuleId: 'rule-03'
  },
  {
    id: 'ep-04',
    name: 'Edge Cache Invalidation: GCP BigQuery ➔ Cloudflare Edge',
    sourceNodeId: 'node-gcp-bigquery',
    targetNodeIds: ['node-cloudflare-r2'],
    syncMode: 'event_driven',
    status: 'paused',
    conflictPolicy: 'source_authoritative',
    eventsPerSec: 0,
    avgLatencyMs: 9,
    dataTransformedCount: 412000,
    lastSyncTime: '1 hour ago',
    filters: ['table_id == "cdn_rules"'],
    yGeniTransformEnabled: false
  }
];

export const INITIAL_YGENI_RULES: YGeniMappingRule[] = [
  {
    id: 'rule-01',
    title: 'DynamoDB JSON Unnesting to BigQuery Schema',
    sourceSchemaName: 'AWS DynamoDB Item (DynamoDB Document format)',
    targetSchemaName: 'GCP BigQuery Customer Analytics Table',
    confidenceScore: 0.99,
    fieldMappings: [
      { sourceField: 'user_id.S', targetField: 'customer_id', transformation: 'Trim & Uppercase', dataType: 'STRING', confidence: 1.0 },
      { sourceField: 'created_at.N', targetField: 'signup_timestamp', transformation: 'Epoch Ms to ISO UTC Timestamp', dataType: 'TIMESTAMP', confidence: 0.99 },
      { sourceField: 'metadata.M.account_tier.S', targetField: 'subscription_tier', transformation: 'Enum normalizer (lowercase)', dataType: 'STRING', confidence: 0.97 },
      { sourceField: 'billing_address.M.country.S', targetField: 'country_iso2', transformation: 'ISO-3166-1 Alpha 2 converter', dataType: 'STRING', confidence: 0.98 }
    ],
    aiTransformCode: `// YGeni AI Synthesized Transformer
export function transform(source: Record<string, any>) {
  return {
    customer_id: source.user_id?.S?.trim().toUpperCase() || 'UNKNOWN',
    signup_timestamp: new Date(Number(source.created_at?.N || 0)).toISOString(),
    subscription_tier: (source.metadata?.M?.account_tier?.S || 'free').toLowerCase(),
    country_iso2: source.billing_address?.M?.country?.S?.slice(0, 2).toUpperCase() || 'US',
    _synced_by: 'YGeni_EchoPaths_Engine_v3.4'
  };
}`,
    semanticNotes: 'YGeni detected DynamoDB AttributeValue nested structures (.S, .N, .M) and generated zero-loss unnesting to relational BigQuery schema.',
    createdAt: '2026-07-28T10:15:00Z'
  },
  {
    id: 'rule-02',
    title: 'CosmosDB Document ↔ Cloudflare KV High-Speed Edge Serialization',
    sourceSchemaName: 'Azure Cosmos DB Inventory Document',
    targetSchemaName: 'Cloudflare R2 / KV Compressed Record',
    confidenceScore: 0.96,
    fieldMappings: [
      { sourceField: 'id', targetField: 'key', transformation: 'Prefix with "inv:"', dataType: 'STRING', confidence: 1.0 },
      { sourceField: 'sku_number', targetField: 'sku', transformation: 'Direct mapping', dataType: 'STRING', confidence: 0.99 },
      { sourceField: 'quantity_on_hand', targetField: 'qty', transformation: 'Safe Int Parse', dataType: 'INT64', confidence: 0.98 },
      { sourceField: 'last_restocked_utc', targetField: 'updated_at', transformation: 'Timestamp Unix Sec', dataType: 'INT64', confidence: 0.95 }
    ],
    aiTransformCode: `// YGeni Edge Sync Optimizer
export function transform(doc: Record<string, any>) {
  return {
    key: \`inv:\${doc.id}\`,
    sku: doc.sku_number,
    qty: Math.max(0, parseInt(doc.quantity_on_hand || 0, 10)),
    updated_at: Math.floor(new Date(doc.last_restocked_utc).getTime() / 1000)
  };
}`,
    semanticNotes: 'Optimized payload for sub-10ms Cloudflare Edge KV lookups, paring down verbose keys to compact 3-character equivalents.',
    createdAt: '2026-07-29T08:30:00Z'
  },
  {
    id: 'rule-03',
    title: 'Kafka Avro Event Payload ➔ Snowflake Columnar Mapper',
    sourceSchemaName: 'Confluent Avro Schema v2 (Transactions Topic)',
    targetSchemaName: 'Snowflake FIN_DB.PUBLIC.AUDIT_LOGS',
    confidenceScore: 0.97,
    fieldMappings: [
      { sourceField: 'txn_id', targetField: 'TRANSACTION_ID', transformation: 'UUID validation', dataType: 'VARCHAR', confidence: 1.0 },
      { sourceField: 'sender_wallet', targetField: 'SOURCE_ACCOUNT', transformation: 'Mask middle digits', dataType: 'VARCHAR', confidence: 0.96 },
      { sourceField: 'amount_cents', targetField: 'AMOUNT_USD', transformation: 'Divide by 100', dataType: 'DECIMAL(18,2)', confidence: 0.99 },
      { sourceField: 'currency_code', targetField: 'CURRENCY', transformation: 'Uppercase 3-letter ISO', dataType: 'VARCHAR', confidence: 1.0 }
    ],
    aiTransformCode: `// YGeni Financial Precision Transformer
export function transform(event: Record<string, any>) {
  return {
    TRANSACTION_ID: String(event.txn_id),
    SOURCE_ACCOUNT: event.sender_wallet ? event.sender_wallet.replace(/(.{4}).*(.{4})/, '$1****$2') : 'ANONYMOUS',
    AMOUNT_USD: (Number(event.amount_cents || 0) / 100).toFixed(2),
    CURRENCY: (event.currency_code || 'USD').toUpperCase()
  };
}`,
    semanticNotes: 'Enforces PCI-DSS masking on wallet addresses and converts integer cents into standard decimal USD amounts for Snowflake financial reporting.',
    createdAt: '2026-07-29T11:00:00Z'
  }
];

export const INITIAL_CONFLICTS: CrossCloudConflict[] = [
  {
    id: 'conf-801',
    echoPathId: 'ep-02',
    recordId: 'INV-PROD-98104',
    entityName: 'Product Inventory (SKU: AAPL-MBP-16)',
    detectedAt: '3 minutes ago',
    status: 'pending',
    sourceVersion: {
      nodeId: 'node-azure-cosmos',
      timestamp: '2026-07-29T12:14:10.102Z',
      data: {
        id: 'INV-PROD-98104',
        sku_number: 'AAPL-MBP-16',
        quantity_on_hand: 42,
        warehouse_location: 'Azure-US-East-DC1',
        last_restocked_utc: '2026-07-29T12:14:10Z',
        price_usd: 2499.00
      }
    },
    targetVersion: {
      nodeId: 'node-cloudflare-r2',
      timestamp: '2026-07-29T12:14:10.145Z',
      data: {
        id: 'INV-PROD-98104',
        sku_number: 'AAPL-MBP-16',
        quantity_on_hand: 41, // 1 checkout at edge
        warehouse_location: 'Global-Edge-PoP-SFO',
        last_restocked_utc: '2026-07-29T12:10:00Z',
        price_usd: 2399.00 // Flash sale discount applied at edge
      }
    },
    aiRecommendation: {
      resolvedData: {
        id: 'INV-PROD-98104',
        sku_number: 'AAPL-MBP-16',
        quantity_on_hand: 41, // Deduct 1 for edge sale
        warehouse_location: 'Azure-US-East-DC1',
        last_restocked_utc: '2026-07-29T12:14:10Z',
        price_usd: 2399.00, // Retain active promotion
        _resolution_notes: 'YGeni Semantic Resolution: Applied delta decrement (-1 qty) from Edge sale while preserving warehouse restock timestamp from Azure master.'
      },
      strategy: 'YGeni Semantic CRDT Merge',
      confidence: 0.98,
      explanation: 'Detected concurrent updates: Edge processed checkout (41 qty) while Azure restocked location. YGeni applied additive inventory delta with price freeze.'
    }
  },
  {
    id: 'conf-802',
    echoPathId: 'ep-01',
    recordId: 'CUST-USR-44120',
    entityName: 'Customer Profile Update',
    detectedAt: '12 minutes ago',
    status: 'pending',
    sourceVersion: {
      nodeId: 'node-aws-dynamo',
      timestamp: '2026-07-29T12:05:00.000Z',
      data: {
        user_id: 'CUST-USR-44120',
        email: 'alex.rivera@enterprise.com',
        tier: 'Enterprise Platinum',
        phone: '+1-555-019-2834'
      }
    },
    targetVersion: {
      nodeId: 'node-gcp-bigquery',
      timestamp: '2026-07-29T12:04:58.000Z',
      data: {
        customer_id: 'CUST-USR-44120',
        email: 'alex.r@enterprise.com',
        subscription_tier: 'Enterprise Gold',
        phone: '+1-555-019-2834'
      }
    },
    aiRecommendation: {
      resolvedData: {
        customer_id: 'CUST-USR-44120',
        email: 'alex.rivera@enterprise.com',
        subscription_tier: 'Enterprise Platinum',
        phone: '+1-555-019-2834'
      },
      strategy: 'Authoritative Source Upgrade',
      confidence: 0.96,
      explanation: 'AWS DynamoDB contains newer tier upgrade ("Enterprise Platinum") and verified primary email address.'
    }
  }
];

export const INITIAL_EVENT_LOGS: SyncEventLog[] = [
  {
    id: 'log-101',
    timestamp: '12:17:42',
    echoPathId: 'ep-01',
    echoPathName: 'Customer Events',
    sourceNode: 'AWS DynamoDB',
    targetNode: 'GCP BigQuery',
    eventType: 'SYNC_SUCCESS',
    recordsCount: 1420,
    latencyMs: 14,
    details: 'Batch #88102 replicated with zero schema drift. YGeni transformation score: 100%.'
  },
  {
    id: 'log-102',
    timestamp: '12:17:38',
    echoPathId: 'ep-02',
    echoPathName: 'Global Inventory Mesh',
    sourceNode: 'Azure Cosmos DB',
    targetNode: 'Cloudflare R2',
    eventType: 'CONFLICT_DETECTED',
    recordsCount: 1,
    latencyMs: 12,
    details: 'Concurrent write detected on record INV-PROD-98104. YGeni AI conflict engine engaged.'
  },
  {
    id: 'log-103',
    timestamp: '12:17:25',
    echoPathId: 'ep-03',
    echoPathName: 'Financial Audit Vault',
    sourceNode: 'Confluent Kafka',
    targetNode: 'Snowflake DW',
    eventType: 'TRANSFORM_APPLIED',
    recordsCount: 820,
    latencyMs: 27,
    details: 'PCI-DSS wallet masking and currency division applied via YGeni Rule #03.'
  },
  {
    id: 'log-104',
    timestamp: '12:16:50',
    echoPathId: 'ep-01',
    echoPathName: 'Customer Events',
    sourceNode: 'AWS DynamoDB',
    targetNode: 'GCP BigQuery',
    eventType: 'SCHEMA_DRIFT',
    recordsCount: 1,
    latencyMs: 18,
    details: 'Detected new field "metadata.M.referrer_campaign.S" in source. YGeni auto-patched schema target.'
  },
  {
    id: 'log-105',
    timestamp: '12:15:10',
    echoPathId: 'ep-02',
    echoPathName: 'Global Inventory Mesh',
    sourceNode: 'Azure Cosmos DB',
    targetNode: 'Cloudflare R2',
    eventType: 'LATENCY_SPIKE',
    recordsCount: 3100,
    latencyMs: 42,
    details: 'Trans-Atlantic transit route latency temporarily increased from 11ms to 42ms (auto-routed via Edge PoP SFO).'
  }
];

export const INITIAL_SYSTEM_STATS: SystemStats = {
  activeEchoPaths: 3,
  totalRecordsSyncedToday: 54721890,
  globalAvgLatencyMs: 14.8,
  yGeniAutoResolvedConflicts: 1284,
  dataIngressedGb: 2154.7,
  dataEgressedGb: 1980.2,
  connectedCloudCount: 6,
  healthPercentage: 99.8
};
