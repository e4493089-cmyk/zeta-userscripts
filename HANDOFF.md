# 제타 유저스크립트 공동 작업 기록

## 2026-12-19 · 검토 대기

- 검토 기준 커밋 `684cffa03eef`
- 최근 변경 — zeta-capture-ooc-hide.user.js 0.1.17에서 조작 버튼을 이동하고 접을 수 있게 했고 늦게 표시되는 미리보기 헤더를 감지하도록 변경했다.
- Claude 검토 요청 — 모바일에서 버튼 이동과 접기, 이름 가리기 버튼과의 겹침, 대화방 전환 후 미리보기 헤더가 늦게 나타나는 경우를 확인한다. 실제 기기에서 확인한 범위를 명시한다.
- 검토 결과 — 검토 완료 · 수정 권장 2건, 조건부 2건 (Claude, 2026-12-19, 기준 `684cffa03eef` / 확인 시점 HEAD `bd4c22e`)
  - 실제 기기 확인 범위 — **실제 iPhone·Android 기기와 실제 Zeta 페이지에서는 확인하지 않음.** Playwright + Chrome의 iPhone 13 모바일 에뮬레이션(터치, 390×664 세로, 844×390 가로)과 데스크톱 1280×800에서 가상 캡처 미리보기 DOM에 스크립트를 주입해 확인. Zeta의 실제 미리보기 구조는 이 환경에서 볼 수 없음
  - 확인 파일 — `zeta-capture-ooc-hide.user.js` 0.1.17 (getPreview, placeDock, ensureControl, mutationTouchesPreview, start), 겹침 비교용 `zeta-capture-user-mask.user.js` 0.2.33 `placeNameButton`·`updateNameUI`
  - 문제 없음 (에뮬레이션에서 재현 확인)
    - 미리보기를 열면 독이 우하단에 나타나고 닫으면 제거됨
    - 터치 드래그로 이동, 드래그 중 OOC 버튼 클릭이 발생하지 않음, 화면 밖으로 끌어도 뷰포트 안으로 고정, 세로→가로 회전 시 다시 고정됨
    - 접기 시 Y를 유지한 채 오른쪽 끝에 붙고 펼치면 드래그했던 X로 돌아감. 펼친 상태에서 OOC 버튼 탭으로 편집 모드 진입
    - 기본 위치(우하단)는 이름 가리기 버튼(헤더 우측 `top:8px`, 저장·공유 버튼 왼쪽)과 겹치지 않음
    - 늦은 헤더 — 섹션이 먼저 생기고 300ms 뒤 ‘대화 캡처’ 헤더가 추가되는 경우, 기존 버튼에 `aria-label`이 나중에 붙는 경우, 대화방 전환으로 미리보기 요소가 교체되는 경우 모두 다시 감지됨
  - [수정 권장 · 가상 DOM에서 재현] 대체 탐지 경로의 미리보기 루트가 메시지 목록을 포함하지 않을 수 있고 이후 갱신되지 않음
    - 위치 — 65·69행 `header.closest('section,[role="dialog"]') || header.parentElement`, 688행 `if (previewRoot)` 분기
    - 재현 — `<div 루트><div 헤더감싸개><header>대화 캡처…저장 버튼</header></div><div 메시지목록/></div>`처럼 section·dialog가 없고 헤더가 한 겹 감싸여 있으면 루트가 감싸개가 되어 메시지 목록이 범위 밖. 이후 바깥 요소에 `data-sentry-component="CapturePreview"`가 붙어도 변경이 previewRoot 밖이라 무시되어 좁은 루트가 유지됨. 영어 라벨 경로도 같음
    - 영향 — 해당 구조에서는 OOC 후보를 찾지 못해 버튼만 있고 제거가 되지 않음. 실제 Zeta 구조가 이런지는 미확인
    - 권장 — 헤더에서 위로 올라가며 메시지 영역(예: 채팅 루트 선택자)을 포함하는 가장 가까운 조상을 루트로 선택. previewRoot가 대체 경로로 잡힌 경우 `previewSelector` 등장 시 재선택하도록 `mutationTouchesPreview`에 예외 추가
  - [수정 권장 · 재현됨] 독을 헤더 쪽으로 끌면 이름 가리기 버튼과 저장·공유 버튼을 가림
    - 위치 — 172행 독 `z-index:2147483647`(이름 버튼은 2147483645), 위치 제한은 뷰포트 경계만 적용
    - 재현 — 독을 우상단으로 드래그하면 이름 버튼 위치와 저장 버튼 위치의 최상단 요소가 각각 OOC 버튼·접기 버튼이 됨. 위치는 모듈 변수라 같은 페이지에서 다음 미리보기에도 유지됨
    - 권장 — `placeDock()`에서 미리보기 헤더 높이(또는 저장·공유 버튼 하단)보다 위로 못 가게 Y 하한을 두거나, 겹치면 헤더 아래로 밀어냄. 하단 가장자리도 `env(safe-area-inset-*)`만큼 여유를 두는 것을 권장(드래그 후에는 x+w=뷰포트 폭, y+h=뷰포트 높이까지 붙음)
  - [조건부 · 재현됨] 본문에 `pointer-events:none`이 걸린 모달 구조에서는 접기 버튼이 눌리지 않음
    - 위치 — 172행 독, 177행 접기 버튼 스타일에 `pointer-events:auto`가 없음. OOC 버튼은 CSS의 `pointer-events:auto !important` 덕분에 동작
    - 재현 — `body{pointer-events:none}` + `role="dialog"` 미리보기에서 접기 버튼 위치 hit-test가 버튼이 아님. 독 배경을 잡고 드래그하는 것도 불가
    - 영향 — Zeta 미리보기가 Radix 등 본문 포인터를 막는 모달일 때만 해당. 실제 여부 미확인
    - 권장 — 독과 접기 버튼에 `pointer-events:auto` 추가
  - [조건부 · 재현됨] 헤더 문구가 기존 텍스트 노드 값 변경으로만 ‘대화 캡처’가 되면 감지하지 못함
    - 위치 — 719행 observer에 `characterData`가 없음
    - 재현 — 버튼 2개가 있는 헤더가 ‘불러오는 중’으로 먼저 그려지고 같은 텍스트 노드의 값만 바뀌면 다른 변경이 생길 때까지 독이 나타나지 않음
    - 권장 — 문서 전체 `characterData` 감시는 채팅 스트리밍 부하가 크므로, 캡처 진입(캡처 버튼 클릭 등) 후 1–2초 동안만 짧게 재확인하는 방식을 권장
  - 참고 (스크립트 결함으로 보지 않음) — Chrome 에뮬레이션에서 큰 드래그 직후 약 0.2초 안의 탭은 click이 발생하지 않았고 2초 뒤에는 정상. 같은 조건의 빈 페이지에서는 재현되지 않아 원인 미확정. 실제 기기에서 드래그 직후 바로 접기 버튼을 눌러 확인 필요
  - 미확인 — 실제 iOS Safari·Userscripts 앱과 Android에서의 드래그·접기, 노치·홈 인디케이터 영역과의 겹침, 실제 Zeta 미리보기의 하단 UI와 독 기본 위치 겹침, 실제 대화방 전환 시 헤더가 늦게 그려지는 방식, 데스크톱 클래식 스크롤바 환경에서 접힌 독이 스크롤바에 가리는지(`innerWidth` 사용, 테스트 환경은 오버레이 스크롤바라 판단 불가)
  - 추가 근거 (Claude, 같은 날) — 이 저장소 다른 스크립트의 선택자로 실제 미리보기 구조를 대조함
    - 카카오톡 테마(7949행 부근)는 미리보기 헤더를 `CapturePreview > :is(header, div:has(> header), div.flex.flex-row.justify-between:has(h3):has(button))`로 잡고, scene-web에서는 sentry 속성 없이 `div.absolute.inset-0:has([data-capture-page="true"])`로 잡음. 헤더가 div로 감싸이는 구조와 `<header>` 없는 h3 헤더 구조가 실제로 있다는 뜻
    - 그래서 위의 “대체 탐지 경로의 루트가 메시지 목록을 포함하지 않음” 문제는 scene-web에서 실제로 생길 가능성이 높음. h3 헤더 구조에서는 `getPreview()`의 대체 경로가 `header,[role="toolbar"]`만 찾으므로 아예 감지하지 못함
    - OOC Hide는 한국어 라벨을 `이미지 저장`/`이미지 공유`로 찾지만, 이름 가리기(`zeta-capture-user-mask.user.js` 37행)는 `캡처 이미지 저장`/`캡처 이미지 공유`와 `data-testid="capture-preview-save|share"`를 씀. OOC 쪽 라벨은 실제와 다를 가능성이 있음
    - 권장 — 이름 가리기의 `SAVE`·`PREVIEW` 선택자(`[data-capture-page]`, `[data-testid="capture-preview"]`, `div.absolute.inset-0:has(> header …)` 포함)를 OOC Hide와 공유하고, 루트는 `[data-capture-page]`나 메시지 영역을 포함하는 조상으로 정할 것
- Codex 후속 조치 — 검토 결과를 확인한 뒤 필요한 수정과 검증 결과를 기록한다.

## 기록 방법

새 작업은 위에 추가한다. 검토를 마치면 해당 항목에 작성자, 기준 커밋, 확인한 파일과 재현 조건, 결과, 미확인 사항을 남긴다. 문제가 없으면 확인한 범위를 적고 검토 완료로 표시한다.
