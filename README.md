# WONJI's PORTFOLIO WORLD

로블록스·유니티 맵 제작 경험을 보여주는 **스크롤형 3D 게임 월드 포트폴리오**입니다.
방문자는 직접 조작하지 않고, 스크롤에 맞춰 카메라와 캐릭터가 6개 스테이지를 자동으로 이동합니다.

| 스테이지(목차 제목) | 맵 테마 | 포트폴리오 내용 | `content.json` 키 |
| --- | --- | --- | --- |
| 0. 프로필 | 블록이 조립되는 빈 플랫폼 | 이름, 한 줄 소개 | `profile` |
| 1. 자기소개 | 마을 광장 | 자기소개, 관심 분야 | `about` |
| 2. 기술 스택 | 훈련장 | 사용 툴 | `skills` |
| 3. 대표 프로젝트 | 포털이 늘어선 섬 | 대표 제작 맵 3~4개 | `gallery` |
| 4. 활동 기록 | 성장 계단 | 수상·활동·학습 이력 | `quests` |
| 5. 프로필 | 깃발이 있는 정상 | 연락처, 깃허브, SNS | `ending` |

## 실행

```bash
npm install
npm run dev
```

배포는 Vercel에 저장소를 연결하면 됩니다(Vite 프로젝트 자동 인식, 빌드 명령 `npm run build`, 출력 폴더 `dist`).

## 콘텐츠 수정

모든 내용은 `src/data/content.json` 한 곳에서 관리합니다. 이미지는 `public/images/`에 두고 `/images/파일명`으로 참조합니다. 값이 비어 있는 칸은 화면에 빈 슬롯으로 표시됩니다.

| 키 | 스테이지 | 주요 필드 |
| --- | --- | --- |
| `profile` | 0. 프로필 | `name`, `tagline`(대화창에도 출력) |
| `about` | 1. 자기소개 | `intro`(대화창), `interests[]` |
| `skills` | 2. 기술 스택 | `dialog`, `showLevels`(숙련도 표시 여부), `tools[]`: `name`, `abbr`(아이콘 대신 약자), `icon`, `level`(1~5), `description` / `available[]`: 사용 가능한 도구(같은 필드, 인벤토리 아래 칸에 표시) · 아이콘은 `public/images/icons/` |
| `gallery` | 3. 대표 프로젝트 | `dialog`, `maps[]`: `title`, `subtitle`, `engine`, `badge`, `description`, `image`, `imageFit`, `link`(외부 주소 또는 `#id` → 상세 창), `linkLabel`, `detail` |
| `quests` | 4. 활동 기록 | `dialog`, `logs[]`(`type`: 수상/활동/학습, `title`, `date`, `description`), `workStyle[]`, `nextQuests[]` |
| `ending` | 5. 프로필 | `contacts`(`email`, `github`, `githubLabel`, `links[]`: 깃허브 아래 추가 링크 `label`·`text`·`url`, `sns[]`), `cta`(메일 보내기 버튼) |

- 프로젝트 상세 창(`detail`)은 `question`(질문 제목), `blocks[]`(`text` / `image` / `steps`), `cta`(외부 링크 버튼)로 구성됩니다.
- 3D 포털 개수는 프로젝트 수(3~4개)에 맞춰집니다.
- 날짜(`date`)나 SNS가 비어 있으면 표시하지 않습니다.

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
