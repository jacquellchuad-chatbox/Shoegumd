import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// --- API ROUTES ---

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "EchoPaths x YGeni Synchronization Engine",
    geminiConfigured: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString()
  });
});

// AI Endpoint: Generate YGeni Schema Mapping & Transformation Code
app.post("/api/ygeni/generate-mapping", async (req, res) => {
  try {
    const { sourceSchema, targetSchema, sampleRecord } = req.body;

    if (!sourceSchema || !targetSchema) {
      return res.status(400).json({ error: "sourceSchema and targetSchema are required" });
    }

    const ai = getGeminiClient();

    if (!ai) {
      // Fallback deterministic response if no key
      return res.json({
        title: `YGeni Auto Mapping (${sourceSchema.slice(0, 20)} ➔ ${targetSchema.slice(0, 20)})`,
        confidenceScore: 0.95,
        fieldMappings: [
          { sourceField: 'id', targetField: 'entity_id', transformation: 'UUID uppercase', dataType: 'STRING', confidence: 0.99 },
          { sourceField: 'timestamp', targetField: 'created_at', transformation: 'ISO UTC Convert', dataType: 'TIMESTAMP', confidence: 0.98 },
          { sourceField: 'payload', targetField: 'data_blob', transformation: 'JSON Compress', dataType: 'JSON', confidence: 0.92 }
        ],
        aiTransformCode: `// YGeni Auto-Generated Transformer
export function transform(source) {
  return {
    entity_id: String(source.id || '').toUpperCase(),
    created_at: new Date(source.timestamp || Date.now()).toISOString(),
    data_blob: typeof source.payload === 'object' ? JSON.stringify(source.payload) : source.payload,
    _synced_at: new Date().toISOString()
  };
}`,
        semanticNotes: "Local YGeni heuristic rule generated (Configure GEMINI_API_KEY for deep AI reasoning)."
      });
    }

    const prompt = `You are YGeni, an advanced multi-cloud data synchronization AI engine for Echo Paths.
Synthesize an optimal field mapping and transformation rule between two cloud schemas.

SOURCE CLOUD SCHEMA / FORMAT:
${sourceSchema}

TARGET CLOUD SCHEMA / FORMAT:
${targetSchema}

OPTIONAL SAMPLE RECORD:
${sampleRecord ? JSON.stringify(sampleRecord, null, 2) : 'None provided'}

Provide a JSON object response strictly matching this structure:
{
  "title": "Short descriptive title of this mapping",
  "confidenceScore": 0.98,
  "fieldMappings": [
    {
      "sourceField": "field_name_in_source",
      "targetField": "field_name_in_target",
      "transformation": "Description of data clean-up or transformation applied",
      "dataType": "STRING | TIMESTAMP | INT64 | DECIMAL | JSON",
      "confidence": 0.95
    }
  ],
  "aiTransformCode": "// Executable JavaScript/TypeScript transform(source) function code",
  "semanticNotes": "Key semantic insights, schema drift prevention notes, and cloud compatibility highlights."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            confidenceScore: { type: Type.NUMBER },
            fieldMappings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sourceField: { type: Type.STRING },
                  targetField: { type: Type.STRING },
                  transformation: { type: Type.STRING },
                  dataType: { type: Type.STRING },
                  confidence: { type: Type.NUMBER }
                },
                required: ["sourceField", "targetField", "transformation", "dataType"]
              }
            },
            aiTransformCode: { type: Type.STRING },
            semanticNotes: { type: Type.STRING }
          },
          required: ["title", "confidenceScore", "fieldMappings", "aiTransformCode", "semanticNotes"]
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);

  } catch (error: any) {
    console.error("Error generating YGeni mapping:", error);
    res.status(500).json({
      error: "Failed to generate AI schema mapping",
      details: error.message || String(error)
    });
  }
});

// AI Endpoint: Cross-Cloud AI Conflict Resolution
app.post("/api/ygeni/resolve-conflict", async (req, res) => {
  try {
    const { recordId, sourceNodeName, sourceRecord, targetNodeName, targetRecord, conflictContext } = req.body;

    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        resolvedData: {
          ...sourceRecord,
          ...targetRecord,
          _resolved_by: 'YGeni_Fallback_LWW'
        },
        strategy: 'Last Write Wins (Fallback)',
        confidence: 0.90,
        explanation: 'Default fallback strategy applied merging non-overlapping keys.'
      });
    }

    const prompt = `You are YGeni, an intelligent multi-cloud conflict resolution AI.
A concurrent update conflict occurred across two cloud storage nodes in an Echo Path pipeline.

Record ID: ${recordId}
Context: ${conflictContext || 'Concurrent write detected'}

Source Node: ${sourceNodeName}
Source Record:
${JSON.stringify(sourceRecord, null, 2)}

Target Node: ${targetNodeName}
Target Record:
${JSON.stringify(targetRecord, null, 2)}

Synthesize a semantically correct, conflict-free resolved record by combining fields, applying CRDT logic, or prioritizing authoritative updates. Return a JSON object:
{
  "resolvedData": { ... merged json object ... },
  "strategy": "Name of resolution strategy (e.g., YGeni Semantic CRDT Merge, Field Delta Integration, Authoritative Upgrade)",
  "confidence": 0.97,
  "explanation": "Clear, technical rationale for why this merge logic preserves data integrity without loss."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);

  } catch (error: any) {
    console.error("Error resolving conflict with YGeni:", error);
    res.status(500).json({
      error: "Failed to resolve conflict",
      details: error.message || String(error)
    });
  }
});

// AI Endpoint: Echo Path Architecture Recommender
app.post("/api/ygeni/suggest-echo-path", async (req, res) => {
  try {
    const { requirementDescription, sourceCloud, destinationClouds } = req.body;

    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        pathName: `Echo Path: ${sourceCloud || 'Cloud Source'} ➔ Multi-Cloud Mesh`,
        suggestedSyncMode: 'realtime_stream',
        suggestedConflictPolicy: 'ygeni_ai_semantic',
        recommendedFilters: ['status == "ACTIVE"', 'retry_count < 3'],
        estimatedLatencyMs: 15,
        architectureNotes: 'Default high-throughput stream path generated with sub-20ms SLA.'
      });
    }

    const prompt = `You are YGeni, a multi-cloud data pipeline architect.
Suggest an optimal Echo Path configuration based on the user's requirements.

USER REQUIREMENT:
${requirementDescription}

SOURCE CLOUD: ${sourceCloud || 'Auto-Detect'}
DESTINATION CLOUDS: ${destinationClouds ? destinationClouds.join(', ') : 'Auto-Detect'}

Return a JSON object:
{
  "pathName": "Descriptive title for this Echo Path pipeline",
  "suggestedSyncMode": "realtime_stream | delta_microbatch | event_driven | bidirectional_mesh",
  "suggestedConflictPolicy": "ygeni_ai_semantic | last_write_wins | source_authoritative",
  "recommendedFilters": ["array of filter criteria strings"],
  "estimatedLatencyMs": 12,
  "architectureNotes": "Explanation of pipeline design, partition strategy, and zero-data-loss guarantees."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);

  } catch (error: any) {
    console.error("Error suggesting Echo Path:", error);
    res.status(500).json({
      error: "Failed to suggest Echo Path architecture",
      details: error.message || String(error)
    });
  }
});

// --- VITE MIDDLEWARE & PROD STATIC SERVER ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EchoPaths x YGeni Server running on http://localhost:${PORT}`);
  });
}

startServer();
