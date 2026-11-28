# 🛠️ Blogauto Naver (Naver $\rightarrow$ Tistory) API 통합 자동화 콘솔 사양서 v2.0

## 🎯 목표 및 개요
이 시스템은 고고플랙스가 생산한 마스터 콘텐츠(블로그 글)를 **최소 인력으로 최대 채널에 안정적으로 배포**하는 것을 목표로 합니다. 핵심 기능은 Naver 블로그 API를 통해 발행을 시도하고, 성공 여부와 무관하게 Tistory API를 호출하여 동시/순차 발행을 보장하는 것입니다.

가장 중요한 원칙: **하나의 채널 실패는 전체 프로세스를 중단시키지 않으며**, 모든 외부 API 호출은 반드시 재시도 로직(Retry Logic)과 백오프 전략(Backoff Strategy)이 적용되어야 합니다.

## 📝 1. 콘텐츠 데이터 구조 (Input JSON Schema)
모든 발행 요청은 다음 스키마를 준수하는 단일 JSON 객체를 입력으로 받아야 합니다. 이 구조는 시스템의 Single Source of Truth 역할을 수행합니다.

```json
{
  "post_id": "UUID-V4",
  "title": {
    "type": "string",
    "description": "게시글 제목 (최대 50자 권장)"
  },
  "content_html": {
    "type": "string",
    "description": "본문 HTML 형식의 콘텐츠. 이미지 경로는 절대 경로 또는 CDN 기반이어야 함."
  },
  "category": {
    "type": "array",
    "items": {"type": "string"},
    "description": "게시글에 적용할 카테고리 태그 목록 (예: ['AI', '비즈니스'])"
  },
  "tags": {
    "type": "array",
    "items": {"type": "string"},
    "description": "검색 엔진 최적화(SEO)를 위한 해시태그 목록."
  },
  "target_channels": {
    "type": "array",
    "items": {"type": ["string"]},
    "description": "발행을 시도할 채널 식별자. 예: ['naver', 'tistory']"
  }
}
```

## ⚙️ 2. 시스템 워크플로우 및 API 호출 순서 (The Flow)

### A. 전체 프로세스 플로우 다이어그램 (State Machine)
1. **START** $\rightarrow$ `Input Validation` (JSON Schema 검증) $\rightarrow$ `Queueing` (발행 대기열에 추가)
2. `Queueing` $\rightarrow$ `Process Channel Loop` (target_channels 순회 시작)
3. `API Call Naver` $\xrightarrow{\text{Success}}$ **[State: NAVER_SUCCESS]** $\rightarrow$ Tistory 호출 시도
4. `API Call Naver` $\xrightarrow{\text{Fail}}$ **[State: NAVER_FAIL]** $\rightarrow$ 실패 로그 기록 및 다음 채널로 이동 (Tistory는 시도하지 않음)
5. `API Call Tistory` $\xrightarrow{\text{Success}}$ **[State: COMPLETE]** $\rightarrow$ 성공 로깅 완료 및 프로세스 종료
6. `API Call Tistory` $\xrightarrow{\text{Fail}}$ **[State: TISTORY_FAIL]** $\rightarrow$ 실패 로그 기록, 다음 채널로 이동 (또는 전체 배치 실패 처리)

### B. API 호출 상세 시퀀스
| 순서 | 액션 | 대상 API | 필수 파라미터 | 성공/실패 로직 | 비고 |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **Naver 발행 요청** | Naver Blog API (Publish) | `access_token`, `content_html`, `title`, `category[]` | HTTP 200 OK 시 성공. 4xx/5xx 코드는 실패로 간주. | **최우선 순서.** 가장 복잡하므로 먼저 처리. |
| **2** | **Tistory 발행 요청** | Tistory API (Write) | `access_token`, `content_html`, `title`, `category[]` | HTTP 200 OK 시 성공. 4xx/5xx 코드는 실패로 간주. | Naver가 성공했거나, 혹은 독립적으로 실행될 수 있음. |
| **3** | **로그 기록** | Internal DB Logger | `post_id`, `channel`, `status` (SUCCESS/FAIL), `error_details`, `timestamp` | 모든 호출 후 반드시 이 로그를 남겨야 함. | 시스템 감사(Audit)의 핵심. |

## 🚨 3. 실패 루프 및 예외 처리 로직 (Failure Loop Handling)
시스템 안정화가 가장 중요합니다. 다음 규칙을 **반드시** 적용해야 합니다.

### A. 재시도 메커니즘 (Retry Logic)
1. **지수 백오프 (Exponential Backoff):** API 호출 실패 시, 즉시 재시도하지 않습니다. 첫 실패 후 2초 대기 $\rightarrow$ 두 번째 실패 후 4초 대기 $\rightarrow$ 세 번째 실패 후 8초 대기를 기본으로 합니다. (최대 $N$회까지 반복)
2. **상태 코드 기반 판단:**
    *   **`401 Unauthorized`**: 토큰 만료/권한 문제. 즉시 프로세스를 중단하고 관리자 알림을 트리거합니다. (재시도 무의미)
    *   **`429 Too Many Requests`**: Rate Limit 초과. 지수 백오프 로직을 적용하며, 해당 채널의 처리 속도를 강제로 제한해야 합니다.
    *   **`5xx Server Error`**: 서버 문제. 지수 백오프를 적용하고 재시도합니다.

### B. 최종 실패 및 Fallback (Failure Loop Break)
1. **최대 시도 횟수 초과:** 특정 채널(Naver 또는 Tistory)에 대해 $N$번의 재시도를 모두 소진한 경우, 해당 채널은 'Permanent Fail' 상태로 기록하고 다음 채널 처리를 진행합니다. **절대로 하나의 실패가 전체 프로세스를 막아서는 안 됩니다.**
2. **트랜잭션 관리:** 모든 API 호출은 원자적 트랜잭션(Atomic Transaction)으로 간주되어야 합니다. 즉, Naver 발행에 성공했더라도 Tistory에 문제가 생기면, 시스템은 이를 기록하고 수동 개입이 필요한 '부분 실패' 상태로 정의합니다.

## 💻 기술 요구사항 (Technical Requirements)
*   **언어:** Python (FastAPI 권장) 또는 Node.js (Express/NestJS)
*   **모듈화:** `ApiConnector` 클래스 내부에 Naver와 Tistory의 공통 인터페이스를 정의하고, 각 채널별 구현체(NaverClient, TistoryClient)가 이를 상속받아 구현하는 패턴을 사용합니다.
*   **로깅:** 모든 단계(시도 시간, 응답 코드, 성공/실패 여부)를 전용 로거에 기록해야 하며, 이는 추후 장애 분석의 근거 자료가 됩니다.