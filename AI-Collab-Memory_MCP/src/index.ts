#!/usr/bin/env node
/**
 * AI Collab Memory - AI 협업 기억 저장소
 * 
 * 용도:
 * - 작업 로그 기록 (누가 뭘 했는지)
 * - 리서치 결과 공유
 * - 중단 시 복구 (세이브 포인트)
 * - 오케스트레이션 보조
 * 
 * 참고: 실시간 통신용이 아닙니다!
 * 실시간 협업은 Antigravity가 터미널로 직접 호출하세요.
 * 
 * @author 소담 AI 스튜디오
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, "..", "data");
const WORK_LOG_FILE = path.join(DATA_DIR, "work_log.json");
const RESEARCH_FILE = path.join(DATA_DIR, "research.json");
const CHECKPOINT_FILE = path.join(DATA_DIR, "checkpoint.json");

// ==================== 타입 정의 ====================

interface WorkLog {
  id: string;
  agent: string;
  action: string;
  detail: string;
  result?: string;
  tags?: string[];
  createdAt: string;
}

interface Research {
  id: string;
  topic: string;
  findings: string;
  contributor: string;
  sources?: string[];
  tags?: string[];
  createdAt: string;
}

interface Checkpoint {
  id: string;
  title: string;
  agent: string;
  status: string;
  context: string;
  nextSteps: string;
  createdAt: string;
  updatedAt: string;
}

// ==================== 유틸리티 ====================

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadJson<T>(filePath: string, defaultValue: T): T {
  ensureDataDir();
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2));
    return defaultValue;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
  } catch {
    return defaultValue;
  }
}

function saveJson<T>(filePath: string, data: T): void {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function now(): string {
  return new Date().toISOString();
}

// ==================== MCP 서버 ====================

const server = new McpServer({
  name: "ai-collab-memory",
  version: "2.0.0"
});

// ==================== 작업 로그 ====================

server.registerTool(
  "log_work",
  {
    title: "작업 기록",
    description: "AI가 수행한 작업을 기록합니다. 나중에 '누가 뭘 했는지' 확인하거나 중단된 작업을 이어서 할 때 유용합니다.",
    inputSchema: z.object({
      agent: z.string().describe("작업한 AI 이름 (예: Antigravity, Claude Code, Codex)"),
      action: z.string().describe("수행한 작업 (예: 코드 작성, 리서치, 리뷰)"),
      detail: z.string().describe("작업 상세 내용"),
      result: z.string().optional().describe("작업 결과"),
      tags: z.array(z.string()).optional().describe("검색용 태그")
    }).strict()
  },
  async (params) => {
    const logs = loadJson<WorkLog[]>(WORK_LOG_FILE, []);
    const log: WorkLog = {
      id: generateId(),
      agent: params.agent,
      action: params.action,
      detail: params.detail,
      result: params.result,
      tags: params.tags,
      createdAt: now()
    };
    logs.push(log);
    saveJson(WORK_LOG_FILE, logs);
    
    return {
      content: [{
        type: "text",
        text: `[LOG] 작업 기록 완료\n\nID: ${log.id}\nAI: ${log.agent}\n작업: ${log.action}\n내용: ${log.detail}${log.result ? `\n결과: ${log.result}` : ""}${log.tags ? `\n태그: ${log.tags.join(", ")}` : ""}`
      }]
    };
  }
);

server.registerTool(
  "get_work_log",
  {
    title: "작업 로그 조회",
    description: "기록된 작업 로그를 조회합니다. 특정 AI의 작업이나 태그로 필터링할 수 있습니다.",
    inputSchema: z.object({
      agent: z.string().optional().describe("특정 AI로 필터"),
      tag: z.string().optional().describe("태그로 필터"),
      limit: z.number().default(10).describe("조회할 개수 (기본 10개)")
    }).strict()
  },
  async (params) => {
    const logs = loadJson<WorkLog[]>(WORK_LOG_FILE, []);
    let filtered = logs;
    
    if (params.agent) {
      filtered = filtered.filter(l => l.agent === params.agent);
    }
    if (params.tag) {
      filtered = filtered.filter(l => l.tags?.includes(params.tag!));
    }
    
    filtered = filtered.slice(-params.limit).reverse();
    
    if (filtered.length === 0) {
      return {
        content: [{
          type: "text",
          text: "[LOG] 작업 기록이 없습니다."
        }]
      };
    }
    
    const logList = filtered.map(l => 
      `[${l.agent}] ${l.action}\n  ID: ${l.id}\n  내용: ${l.detail.substring(0, 80)}${l.detail.length > 80 ? "..." : ""}\n  시간: ${l.createdAt}`
    ).join("\n\n");
    
    return {
      content: [{
        type: "text",
        text: `[LOG] 작업 기록 (${filtered.length}건)\n${"=".repeat(40)}\n\n${logList}`
      }]
    };
  }
);

// ==================== 리서치 공유 ====================

server.registerTool(
  "save_research",
  {
    title: "리서치 저장",
    description: "리서치 결과를 저장합니다. 다른 AI가 나중에 검색해서 활용할 수 있습니다.",
    inputSchema: z.object({
      topic: z.string().describe("리서치 주제"),
      findings: z.string().describe("발견한 내용"),
      contributor: z.string().describe("작성한 AI 이름"),
      sources: z.array(z.string()).optional().describe("출처 목록"),
      tags: z.array(z.string()).optional().describe("검색용 태그")
    }).strict()
  },
  async (params) => {
    const research = loadJson<Research[]>(RESEARCH_FILE, []);
    const entry: Research = {
      id: generateId(),
      topic: params.topic,
      findings: params.findings,
      contributor: params.contributor,
      sources: params.sources,
      tags: params.tags,
      createdAt: now()
    };
    research.push(entry);
    saveJson(RESEARCH_FILE, research);
    
    return {
      content: [{
        type: "text",
        text: `[RESEARCH] 리서치 저장 완료\n\nID: ${entry.id}\n주제: ${entry.topic}\n작성: ${entry.contributor}${entry.tags ? `\n태그: ${entry.tags.join(", ")}` : ""}`
      }]
    };
  }
);

server.registerTool(
  "search_research",
  {
    title: "리서치 검색",
    description: "저장된 리서치를 검색합니다. 키워드, 태그, 작성자로 찾을 수 있습니다.",
    inputSchema: z.object({
      keyword: z.string().optional().describe("검색 키워드"),
      tag: z.string().optional().describe("태그로 필터"),
      contributor: z.string().optional().describe("작성자로 필터")
    }).strict()
  },
  async (params) => {
    const research = loadJson<Research[]>(RESEARCH_FILE, []);
    let filtered = research;
    
    if (params.keyword) {
      const kw = params.keyword.toLowerCase();
      filtered = filtered.filter(r => 
        r.topic.toLowerCase().includes(kw) || 
        r.findings.toLowerCase().includes(kw)
      );
    }
    if (params.tag) {
      filtered = filtered.filter(r => r.tags?.includes(params.tag!));
    }
    if (params.contributor) {
      filtered = filtered.filter(r => r.contributor === params.contributor);
    }
    
    if (filtered.length === 0) {
      return {
        content: [{
          type: "text",
          text: "[RESEARCH] 검색 결과가 없습니다."
        }]
      };
    }
    
    const results = filtered.map(r => 
      `[${r.contributor}] ${r.topic}\n  ID: ${r.id}\n  내용: ${r.findings.substring(0, 100)}${r.findings.length > 100 ? "..." : ""}`
    ).join("\n\n");
    
    return {
      content: [{
        type: "text",
        text: `[RESEARCH] 검색 결과 (${filtered.length}건)\n${"=".repeat(40)}\n\n${results}`
      }]
    };
  }
);

// ==================== 체크포인트 (세이브 포인트) ====================

server.registerTool(
  "save_checkpoint",
  {
    title: "체크포인트 저장",
    description: "현재 작업 상태를 저장합니다. 작업이 중단되더라도 나중에 이어서 할 수 있습니다.",
    inputSchema: z.object({
      title: z.string().describe("체크포인트 제목 (예: API 개발 50% 완료)"),
      agent: z.string().describe("저장하는 AI 이름"),
      status: z.string().describe("현재 상태 (예: 진행 중, 대기 중, 리뷰 필요)"),
      context: z.string().describe("현재까지 진행한 내용"),
      nextSteps: z.string().describe("다음에 해야 할 작업")
    }).strict()
  },
  async (params) => {
    const checkpoints = loadJson<Checkpoint[]>(CHECKPOINT_FILE, []);
    const timestamp = now();
    const checkpoint: Checkpoint = {
      id: generateId(),
      title: params.title,
      agent: params.agent,
      status: params.status,
      context: params.context,
      nextSteps: params.nextSteps,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    checkpoints.push(checkpoint);
    saveJson(CHECKPOINT_FILE, checkpoints);
    
    return {
      content: [{
        type: "text",
        text: `[SAVE] 체크포인트 저장 완료\n\nID: ${checkpoint.id}\n제목: ${checkpoint.title}\n상태: ${checkpoint.status}\n\n진행 내용:\n${checkpoint.context.substring(0, 150)}${checkpoint.context.length > 150 ? "..." : ""}\n\n다음 단계:\n${checkpoint.nextSteps}`
      }]
    };
  }
);

server.registerTool(
  "load_checkpoint",
  {
    title: "체크포인트 불러오기",
    description: "저장된 체크포인트를 불러옵니다. 중단된 작업을 이어서 시작할 때 사용하세요.",
    inputSchema: z.object({
      checkpointId: z.string().optional().describe("특정 체크포인트 ID (없으면 최신 5개 표시)"),
      agent: z.string().optional().describe("특정 AI의 체크포인트만 조회")
    }).strict()
  },
  async (params) => {
    const checkpoints = loadJson<Checkpoint[]>(CHECKPOINT_FILE, []);
    
    if (params.checkpointId) {
      const cp = checkpoints.find(c => c.id === params.checkpointId);
      if (!cp) {
        return {
          content: [{
            type: "text",
            text: `[LOAD] 체크포인트를 찾을 수 없습니다: ${params.checkpointId}`
          }]
        };
      }
      return {
        content: [{
          type: "text",
          text: `[LOAD] 체크포인트 불러오기\n\nID: ${cp.id}\n제목: ${cp.title}\nAI: ${cp.agent}\n상태: ${cp.status}\n저장 시간: ${cp.createdAt}\n\n=== 진행 내용 ===\n${cp.context}\n\n=== 다음 단계 ===\n${cp.nextSteps}`
        }]
      };
    }
    
    let filtered = checkpoints;
    if (params.agent) {
      filtered = filtered.filter(c => c.agent === params.agent);
    }
    filtered = filtered.slice(-5).reverse();
    
    if (filtered.length === 0) {
      return {
        content: [{
          type: "text",
          text: "[LOAD] 저장된 체크포인트가 없습니다."
        }]
      };
    }
    
    const cpList = filtered.map(c => 
      `[${c.status}] ${c.title}\n  ID: ${c.id}\n  AI: ${c.agent}\n  다음: ${c.nextSteps.substring(0, 50)}${c.nextSteps.length > 50 ? "..." : ""}`
    ).join("\n\n");
    
    return {
      content: [{
        type: "text",
        text: `[LOAD] 체크포인트 목록 (${filtered.length}개)\n${"=".repeat(40)}\n\n${cpList}\n\n특정 체크포인트 상세 보기: checkpointId 지정`
      }]
    };
  }
);

// ==================== 전체 현황 ====================

server.registerTool(
  "memory_status",
  {
    title: "메모리 현황",
    description: "AI 협업 메모리의 전체 현황을 확인합니다. 작업 로그, 리서치, 체크포인트 통계를 보여줍니다.",
    inputSchema: z.object({}).strict()
  },
  async () => {
    const logs = loadJson<WorkLog[]>(WORK_LOG_FILE, []);
    const research = loadJson<Research[]>(RESEARCH_FILE, []);
    const checkpoints = loadJson<Checkpoint[]>(CHECKPOINT_FILE, []);
    
    // AI별 작업 수
    const agentStats: Record<string, number> = {};
    logs.forEach(l => {
      agentStats[l.agent] = (agentStats[l.agent] || 0) + 1;
    });
    const agentList = Object.entries(agentStats)
      .map(([agent, count]) => `  - ${agent}: ${count}건`)
      .join("\n") || "  (없음)";
    
    // 최근 체크포인트
    const recentCp = checkpoints.slice(-3).reverse();
    const cpList = recentCp.length > 0
      ? recentCp.map(c => `  - [${c.status}] ${c.title}`).join("\n")
      : "  (없음)";
    
    // 최근 리서치
    const recentResearch = research.slice(-3).reverse();
    const resList = recentResearch.length > 0
      ? recentResearch.map(r => `  - ${r.topic} (by ${r.contributor})`).join("\n")
      : "  (없음)";
    
    return {
      content: [{
        type: "text",
        text: `[MEMORY] AI 협업 메모리 현황\n${"=".repeat(40)}\n\n[통계]\n  - 작업 로그: ${logs.length}건\n  - 리서치: ${research.length}건\n  - 체크포인트: ${checkpoints.length}개\n\n[AI별 작업]\n${agentList}\n\n[최근 체크포인트]\n${cpList}\n\n[최근 리서치]\n${resList}`
      }]
    };
  }
);

// ==================== 서버 시작 ====================

async function main(): Promise<void> {
  ensureDataDir();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[AI-Collab-Memory] Server started");
  console.error("[AI-Collab-Memory] Data path:", DATA_DIR);
}

main().catch((error: Error) => {
  console.error("[AI-Collab-Memory] Failed to start:", error);
  process.exit(1);
});
