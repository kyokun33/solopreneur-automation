# 🚨 고고플랙스 최종 상호작용 와이어프레임 세트 & 개발 사양서 V1.0

**[적용 원칙]**
*   **Anti-Loss Funnel 논리:** 모든 UX는 사용자가 무언가를 '잃을 수 있다'는 불안감을 자극하는 데 초점을 맞춥니다.
*   **Legal Gate 최우선:** 법적 고지(Disclaimer) 및 동의 획득 프로세스는 UI 흐름상 가장 중요하며, 시각적으로 제거할 수 없습니다.
*   **Panic Amplification:** 시스템 오류(4xx/5xx)는 단순한 기술 문제가 아닌 '사용자 책임'과 연결되어 공포감을 증폭시킵니다.

---

## 1. 🌐 메인 플로우 다이어그램 (Funnel Flow Map)

| 단계 | 트리거 이벤트 | UI 액션 및 목표 | 법적 장치 통합 지점 |
| :--- | :--- | :--- | :--- |
| **A. 초기 진입** | 랜딩 페이지 로드 | Loss Scorecard 위젯 노출 (시간 손실분 + 리스크 비용). H1: 위기감 조성 카피 필수. | 첫 CTA 버튼 클릭 전, Model 2의 필요성을 강조하는 경고 배너 배치. |
| **B. 핵심 액션** | Model 1 결제 시도 (`$99`) | 성공적으로 결제가 진행되는 것처럼 보이다가, 다음 단계(Model 2)로 강제 전환 유도 (Exit Intent Pop-up). | **[Disclaimer Gate #1]**: "Model 2가 가장 완벽한 해결책입니다." 경고 메시지 및 필수 동의 체크박스 삽입. |
| **C. 시스템 실패** | API 호출 실패 (403/500) | 일반적인 에러 페이지 대신, '시스템 오류와 사용자 책임'을 강조하는 전용 페이지로 리디렉션. | **[Disclaimer Gate #2]**: 페이지 상단에 "본 오류는 법적 고지 미확인에서 비롯될 수 있습니다." 문구 및 *위험 경고(Warning Red)* 배너 필수. |
| **D. 이탈 방어** | 구독 해지 버튼 클릭 | 단순 취소창 대신, 강력한 위기감과 손실을 재강조하는 팝업 호출. | **[Disclaimer Gate #3]**: "정말로 포기하시겠습니까? 잠시 Model 1로 돌아가 실시간 리스크를 확인하세요." (Exit Intent Pop-up) |

---

## 2. 💥 시스템 오류 상태 Mockup & 스펙 (`mockup_error_state`)

**[사용 지점]:** 모든 핵심 트랜잭션 실패(4xx, 5xx).
**[목적]:** 기술적 실패를 '법률적 리스크'와 연결하여 사용자에게 죄책감과 공포감을 느끼게 함.

*   **비주얼:** 배경은 `#FFFFFF`를 유지하되, 에러 메시지 주변에 `Warning Red (#CC3333)`의 글리치/깜빡임 효과(`Flicker`) 애니메이션을 적용합니다.
*   **H1 (Title):** "🔴 [경고] 치명적인 데이터 무결성 리스크 감지: 트랜잭션 실패"
*   **본문 카피:** "시스템 오류(Error Code: 503)는 기술적 문제가 아닙니다. 이는 **핵심 법규 준수 절차를 우회했거나, 필수 고지 게이트(Disclaimer Gate)**를 거치지 않았기 때문에 발생하는 *사용자 책임 기반의 리스크*일 수 있습니다."
*   **Micro-interaction:** 에러 발생 시, 3초간 화면 중앙에 `[ILLEGAL ACCESS]`라는 글자가 빨간색으로 강렬하게 깜빡이다가 사라지고 최종 오류 메시지가 나타나야 합니다.

---

## 3. 🔒 Micro-Interaction Specs (개발팀용) (`micro_interaction_specs.json`)

**[목적]:** 코다리가 개발에 착수할 수 있도록 모든 법적 고지 및 동의 과정을 JSON 형태로 명세화합니다.
**[규칙]:** 모든 상호작용은 팝업/모달 형태로 나타나야 하며, 사용자가 '확인'을 누르기 전까지 뒤의 콘텐츠는 가려져야 합니다.

```json
{
  "gateway_id": "DisclaimerGate",
  "version": "1.0",
  "components": [
    {
      "trigger": "Model 1 결제 시도 (CTA Click)",
      "type": "Modal Pop-up (Blocking)",
      "priority": "Critical",
      "visual_spec": {
        "title": "⚠️ Model 2 전환 필수 고지: 법적 리스크 관리의 완벽한 해결책",
        "color_scheme": {"accent": "#CC3333", "background": "#FFF0F0"},
        "animation": "Fade-in Up (Scale 1.05 -> 1.0)",
        "required_elements": [
          {"element": "Warning Banner", "content": "현재 사용 중인 Model 1은 법적 리스크에 대한 근본적인 방어책을 제공하지 못합니다.", "style": "Bold, Red Text"},
          {"element": "Explanation Body", "content": "지속적인 법률 환경 변화에 대응하려면 전담 컨설턴트 접근권이 포함된 Model 2가 필수입니다."},
          {"element": "Mandatory Checkbox", "label": "Model 2의 필요성을 인지하고, 추가 리스크 발생 시 책임 소재를 이해했습니다.", "status": "Required (Checked before proceeding)"}
        ]
      },
      "action_on_completion": "CTA 버튼을 Model 2 결제 페이지로 강제 리디렉션."
    },
    {
      "trigger": "구독 해지 요청 시도 (Exit Intent)",
      "type": "Full Screen Overlay Pop-up",
      "priority": "High",
      "visual_spec": {
        "title": "🛑 경고: 서비스 이탈 전, 잠시 멈춰주세요. 당신의 손실을 재확인합니다.",
        "color_scheme": {"accent": "#CC3333"},
        "animation": "Zoom In (강렬한 시선 집중)",
        "required_elements": [
          {"element": "Loss Re-emphasis", "content": "현재까지 확보된 '시간 절약 [XX] 시간'과 '잠재 리스크 비용 $[XXX]'을 포기하시겠습니까?", "style": "Large, Red Font"},
          {"element": "Exit Disclaimer", "content": "해지 시 법적 책임 소재에 대한 추후 주장은 서비스 이용 약관에 따라 거부될 수 있습니다.", "style": "Small, Deep Charcoal Text"}
        ]
      },
      "action_on_completion": "재결제 유도 CTA (가장 크고 눈에 띄게 배치)"
    }
  ]
}
```

---