# BusinessTalk

비즈니스 영어 회화 연습 PWA. 글로벌로 뻗어가는 K-웰니스 기업 **Vireo Wellness**의
R&D센터 연구원이 되어, 실험실·회의실·박람회장을 오가며 신제품과 기술을 세계에
영어로 소개하는 상황을 듣고 따라 말하며 연습합니다. 22개 카테고리 · 88개 상황.

## 로컬 실행
정적 서버가 필요합니다 (Service Worker·fetch는 `file://`에서 동작하지 않음):

    python -m http.server 8000
    # 브라우저에서 http://localhost:8000 열기

## 테스트
    npm install
    npm test

## 배포
정적 파일을 무료 호스팅(GitHub Pages / Netlify 등)에 업로드합니다.
빌드 단계가 없으므로 저장소 루트를 그대로 게시하면 됩니다.
폰에서 사이트를 연 뒤 "홈 화면에 추가"로 설치하면 오프라인으로 동작합니다.

## 콘텐츠 수정
모든 대화는 `data/content.json` 한 파일에 있습니다. 수정 후 `npm test`로
형식·개수를 검증하세요. 콘텐츠를 바꾸면 `sw.js`의 `CACHE` 버전을 올려야
기존 캐시가 갱신됩니다.

## 구조
- `index.html`, `css/styles.css` — 앱 셸·스타일
- `js/` — app(라우팅), render(대화 화면과 인트로 스토리 화면 `renderStory`), tts, storage, search, contentSchema
- `data/content.json` — `meta`(Vireo Wellness 세계관·주인공·등장인물 소개, 홈 화면 인트로에 쓰임)와
  콘텐츠 본문(22개 카테고리 · 88개 상황)
- `manifest.json`, `sw.js`, `icons/` — PWA
