---
name: ai-collab-memory
description: "AI 협업 기억 저장소 - 작업 로그, 리서치 공유, 체크포인트(세이브 포인트) 기능. 중단된 작업 복구와 협업 기록 추적용"
license: MIT
allowed-tools: all
---

# AI-Collab-Memory

## 용도
- 작업 로그 기록 (누가 뭘 했는지)
- 리서치 결과 공유
- 체크포인트 저장 (중단 시 복구)
- 오케스트레이션 보조

## 주의
실시간 AI 간 통신용이 아닙니다!
실시간 협업은 Antigravity가 터미널로 직접 호출하세요.

## 도구 (7개)
- log_work - 작업 기록
- get_work_log - 로그 조회
- save_research - 리서치 저장
- search_research - 리서치 검색
- save_checkpoint - 세이브 포인트 저장
- load_checkpoint - 세이브 포인트 불러오기
- memory_status - 전체 현황

## 사용 예시
"이 작업 로그에 기록해"
"리서치 저장해줘"
"체크포인트 저장해"
"마지막 체크포인트 불러와"
