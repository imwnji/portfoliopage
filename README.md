# WONJI's PORTFOLIO WORLD

로블록스·유니티 맵 제작 경험을 보여주는 **스크롤형 3D 게임 월드 포트폴리오**입니다.
방문자는 직접 조작하지 않고, 스크롤에 맞춰 카메라와 캐릭터가 6개 스테이지를 자동으로 이동합니다.

| 스테이지 | 맵 테마 | 포트폴리오 내용 | `content.json` 키 |
| --- | --- | --- | --- |
| 0. 로딩 | 블록이 조립되는 빈 플랫폼 | 이름, 한 줄 소개 | `profile` |
| 1. 스폰 지점 | 마을 광장 | 자기소개, 관심 분야 | `about` |
| 2. 스킬 트리 | 훈련장 | 사용 툴 | `skills` |
| 3. 월드 갤러리 | 포털이 늘어선 섬 | 대표 제작 맵 3~4개 | `gallery` |
| 4. 퀘스트 로그 | 성장 계단 | 수상·활동·학습 이력 | `quests` |
| 5. 엔딩 | 깃발이 있는 정상 | 연락처, 깃허브, SNS | `ending` |

## 실행

```bash
npm install
npm run dev
```

배포는 Vercel에 저장소를 연결하면 됩니다(Vite 프로젝트 자동 인식, 빌드 명령 `npm run build`, 출력 폴더 `dist`).

## 콘텐츠 채우기

모든 내용은 `src/data/content.json` 한 곳에서 관리하며, 지금은 비어 있습니다. 비어 있는 칸은 화면에 빈 슬롯으로 표시됩니다.

```json
{
  "profile": { "name": "이름", "tagline": "한 줄 소개" },
  "about": { "intro": "자기소개 (대화창에 타자기처럼 출력)", "interests": ["관심 분야", "..."] },
  "skills": {
    "dialog": "훈련 교관 대사",
    "tools": [{ "name": "Roblox Studio", "icon": "/icons/roblox.png", "level": 4, "description": "툴팁" }]
  },
  "gallery": {
    "dialog": "포털 관리인 대사",
    "maps": [{ "title": "맵 이름", "engine": "Unity", "description": "설명", "image": "/maps/1.jpg", "link": "https://..." }]
  },
  "quests": {
    "dialog": "기록 보관인 대사",
    "logs": [{ "type": "수상", "title": "제목", "date": "2025.06", "description": "설명" }]
  },
  "ending": {
    "dialog": "마지막 인사",
    "contacts": { "email": "", "github": "https://github.com/...", "sns": [{ "label": "Instagram", "url": "https://..." }] }
  }
}
```

- `quests.logs[].type`은 `수상` / `활동` / `학습` 중 하나입니다.
- 이미지·아이콘 파일은 `public/` 폴더에 넣고 `/파일명`으로 참조합니다.

## 구조

```
src/
├─ data/          content.json(내용), stages.js(스테이지 구조)
├─ world/         3D 월드 — layout(경로·카메라 위치), Scenery(맵), Character, CameraRig
├─ ui/            HUD, 시작 화면, 대화창, 카드, 2D 버전(FlatView), 3D 스크롤(WorldView)
└─ lib/           진행률 계산, 전역 스토어, 8bit 효과음(WebAudio)
```

- **스크롤 연동 카메라**: GSAP ScrollTrigger가 스크롤 진행률(0~100%)을 읽고, 캐릭터와 카메라가 스테이지 사이 경로를 따라 이동합니다. 역스크롤하면 되감깁니다. 각 스테이지 근처에서는 잠시 멈춰 UI를 읽을 시간을 줍니다.
- **게임 UI**: 상단 HUD에 현재 스테이지와 진행 바를 표시합니다(체크포인트를 누르면 해당 스테이지로 이동). 도착하면 대화창과 카드가 나타납니다.
- **효과음**: 시작 화면에서 ON/OFF를 고르며 기본값은 OFF입니다. 음원 파일 없이 WebAudio로 만듭니다.
- **2D / 3D 토글**: 상단 토글로 2D 일러스트+텍스트 버전과 3D 버전을 오갈 수 있습니다. 모션 감소 설정이 켜져 있거나 WebGL을 쓸 수 없으면 2D로 시작합니다.
