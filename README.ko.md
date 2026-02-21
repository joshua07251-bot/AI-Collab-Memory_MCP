🌏 [한국어](README.ko.md) | [English](README.md)

# 🧠 AI-Collab-Memory

> **AI 협업 기억 저장소** - 작업 로그, 리서치 공유, 중단 시 복구를 위한 MCP 서버

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green.svg)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org)
[![MCP](https://img.shields.io/badge/MCP-Server-purple.svg)](https://modelcontextprotocol.io)

---

## ⚠️ 이건 뭐고, 뭐가 아닌가?

| O (가능) | X (불가능) |
|----------|-----------|
| 작업 기록 저장 | 실시간 AI 간 통신 |
| 리서치 결과 공유 | 자동 명령 전달 |
| 중단 후 복구 (세이브 포인트) | AI가 다른 AI를 깨워서 실행 |
| 누가 뭘 했는지 추적 | |

**실시간 협업은?** → Antigravity가 터미널로 Claude Code/Codex 직접 호출!

---

## 🚀 설치하기

### 사전 요구사항
- **Node.js** (v18 이상) - [다운로드](https://nodejs.org)

### 설치 방법
1. 이 저장소를 클론하거나 다운로드
2. `install.bat` 더블클릭 (Windows) 또는:
   ```bash
   npm install && npm run build
   ```
3. 완료!

---

## 🔌 MCP 등록

> 💡 `<설치경로>`를 실제 설치한 경로로 변경하세요.

### Claude Code
```bash
claude mcp add ai-collab-memory -- node "<설치경로>/AI-Collab-Memory/dist/index.js"
```

### Codex (`~/.codex/config.toml`)
```toml
[mcp_servers.ai-collab-memory]
command = "node"
args = ["<설치경로>/AI-Collab-Memory/dist/index.js"]
```

### Antigravity / Claude Desktop (JSON)
```json
{
  "mcpServers": {
    "ai-collab-memory": {
      "command": "node",
      "args": ["<설치경로>/AI-Collab-Memory/dist/index.js"]
    }
  }
}
```

---

## 🛠️ 도구 목록 (7개)

### 작업 로그
| 도구 | 설명 |
|------|------|
| `log_work` | 작업 기록 저장 |
| `get_work_log` | 작업 로그 조회 |

### 리서치
| 도구 | 설명 |
|------|------|
| `save_research` | 리서치 결과 저장 |
| `search_research` | 리서치 검색 |

### 체크포인트 (세이브 포인트)
| 도구 | 설명 |
|------|------|
| `save_checkpoint` | 현재 상태 저장 (중단 대비) |
| `load_checkpoint` | 저장된 상태 불러오기 |

### 현황
| 도구 | 설명 |
|------|------|
| `memory_status` | 전체 현황 조회 |

---

## 📖 사용 예시

### 작업 기록하기
> "이 작업 로그에 기록해줘. Claude Code가 API 만들었어."

### 리서치 저장하기
> "이 리서치 결과 저장해줘."

### 체크포인트 저장 (중단 대비)
> "지금 상태 체크포인트로 저장해. 내일 이어서 하려고."

### 이어서 작업하기
> "마지막 체크포인트 불러와줘."

### 현황 확인
> "메모리 현황 보여줘."

---

## 💡 핵심 사용 시나리오

### 시나리오 1: 작업 중단 대비

```
1. 작업 진행 중
   → "지금 상태 체크포인트로 저장해"

2. (컴퓨터 꺼짐 / 세션 끊김)

3. 다음 날
   → "마지막 체크포인트 불러와"
   → 어디까지 했는지 + 다음 할 일 확인
   → 바로 이어서 작업!
```

### 시나리오 2: 협업 기록 추적

```
1. Claude Code: API 개발 완료
   → "작업 로그에 기록해"

2. Codex: 프론트엔드 개발
   → "작업 로그에 기록해"

3. 나중에 확인
   → "작업 로그 보여줘"
   → 누가 뭘 했는지 한눈에 파악
```

### 시나리오 3: 리서치 공유

```
1. Antigravity: React 18 리서치
   → "리서치 저장해"

2. Claude Code: 코드 작성할 때
   → "React 리서치 검색해"
   → 이미 조사된 내용 활용!
```

---

## 📁 프로젝트 구조

```
AI-Collab-Memory/
├── src/
│   └── index.ts           ← MCP 서버 소스 (도구 7개)
├── data/                  ← 런타임 데이터 (자동 생성, git 제외)
│   ├── work_log.json
│   ├── research.json
│   └── checkpoint.json
├── dist/                  ← 빌드 결과물 (자동 생성)
├── install.bat            ← Windows 원클릭 설치
├── package.json
├── tsconfig.json
├── SKILL.md               ← Claude 스킬 정의
├── README.md              ← 영문 문서
├── README.ko.md           ← 한글 문서 (이 파일)
└── LICENSE
```

---

## 📝 라이선스
MIT License. 자세한 내용은 [LICENSE](LICENSE)를 참조하세요.

## 👤 제작
**소담 AI 스튜디오**
