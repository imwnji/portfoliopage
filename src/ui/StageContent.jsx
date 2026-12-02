import content from '../data/content.json';
import { STAGES } from '../data/stages';

// 스테이지 대화창에 들어갈 문장 (content.json)
export function dialogFor(stageId) {
  switch (stageId) {
    case 'loading':
      return content.profile.tagline;
    case 'spawn':
      return content.about.intro;
    default:
      return content[stageId]?.dialog || '';
  }
}

const pad = (arr, n) => [...arr, ...Array(Math.max(0, n - arr.length)).fill(null)];

function Field({ label, value, href }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      {value ? (
        href ? (
          <a className="field-value" href={href} target="_blank" rel="noreferrer">
            {value}
          </a>
        ) : (
          <span className="field-value">{value}</span>
        )
      ) : (
        <span className="field-empty" aria-label="비어 있음" />
      )}
    </div>
  );
}

function SectionTitle({ children, count }) {
  return (
    <div className="section-title">
      <span>{children}</span>
      {count !== undefined && <span className="section-count">{count}</span>}
    </div>
  );
}

/* 0. 로딩: 이름, 한 줄 소개 */
function PlayerCard() {
  const { name, tagline } = content.profile;
  return (
    <div className="card player-card">
      <div className="player-avatar" aria-hidden="true">
        <span />
      </div>
      <div className="player-info">
        <SectionTitle>PLAYER</SectionTitle>
        <Field label="이름" value={name} />
        <Field label="한 줄 소개" value={tagline} />
      </div>
    </div>
  );
}

/* 1. 스폰 지점: 자기소개, 관심 분야 */
function Interests() {
  const list = content.about.interests;
  return (
    <div className="card">
      <SectionTitle count={list.length}>관심 분야</SectionTitle>
      <div className="chips">
        {pad(list, 3).map((it, i) =>
          it ? (
            <span className="chip" key={i}>
              {it}
            </span>
          ) : (
            <span className="chip chip-empty" key={i} aria-label="비어 있음" />
          )
        )}
      </div>
    </div>
  );
}

/* 2. 스킬 트리: 사용 툴 인벤토리 */
function Inventory() {
  const tools = content.skills.tools;
  return (
    <div className="card">
      <SectionTitle count={`${tools.length}/8`}>인벤토리 · 사용 툴</SectionTitle>
      <div className="inventory">
        {pad(tools, 8).map((tool, i) =>
          tool ? (
            <div className="slot slot-filled" key={i} title={tool.description || tool.name}>
              {tool.icon ? <img src={tool.icon} alt="" /> : <span className="slot-initial">{tool.name?.[0]}</span>}
              <span className="slot-name">{tool.name}</span>
              {tool.level ? (
                <span className="slot-level" aria-label={`숙련도 ${tool.level}/5`}>
                  {Array.from({ length: 5 }).map((_, k) => (
                    <i key={k} className={k < tool.level ? 'on' : ''} />
                  ))}
                </span>
              ) : null}
            </div>
          ) : (
            <div className="slot" key={i} aria-label="빈 슬롯" />
          )
        )}
      </div>
    </div>
  );
}

/* 3. 월드 갤러리: 대표 제작 맵 3~4개 */
const PORTAL_COLORS = ['#8f7bff', '#4cc3ff', '#ff8a4c', '#5ccf6b'];
function MapGallery() {
  const maps = content.gallery.maps;
  return (
    <div className="card">
      <SectionTitle count={`${maps.length}/4`}>대표 제작 맵</SectionTitle>
      <div className="maps">
        {pad(maps, 4)
          .slice(0, 4)
          .map((m, i) => (
            <article className={`map-card ${m ? '' : 'map-empty'}`} key={i} style={{ '--portal': PORTAL_COLORS[i] }}>
              <div className="map-thumb">
                {m?.image ? <img src={m.image} alt={m.title} /> : <span className="map-portal-label">PORTAL {i + 1}</span>}
              </div>
              <div className="map-body">
                <Field label="맵 이름" value={m?.title} href={m?.link} />
                <Field label="엔진" value={m?.engine} />
                {m?.description && <p className="map-desc">{m.description}</p>}
              </div>
            </article>
          ))}
      </div>
    </div>
  );
}

/* 4. 퀘스트 로그: 수상·활동·학습 이력 */
const QUEST_TYPES = { 수상: 'award', 활동: 'activity', 학습: 'study' };
function QuestLog() {
  const logs = content.quests.logs;
  return (
    <div className="card">
      <SectionTitle count={logs.length}>퀘스트 로그</SectionTitle>
      <div className="quest-legend">
        {Object.entries(QUEST_TYPES).map(([k, v]) => (
          <span key={k} className={`badge badge-${v}`}>
            {k}
          </span>
        ))}
      </div>
      <ol className="quests">
        {pad(logs, 3).map((q, i) =>
          q ? (
            <li className="quest" key={i}>
              <span className={`badge badge-${QUEST_TYPES[q.type] || 'activity'}`}>{q.type}</span>
              <div>
                <div className="quest-title">{q.title}</div>
                {q.date && <div className="quest-date">{q.date}</div>}
                {q.description && <div className="quest-desc">{q.description}</div>}
              </div>
              <span className="quest-check" aria-label="완료">✓</span>
            </li>
          ) : (
            <li className="quest quest-empty" key={i}>
              <span className="badge badge-empty">?</span>
              <span className="field-empty" aria-label="비어 있음" />
            </li>
          )
        )}
      </ol>
    </div>
  );
}

/* 5. 엔딩: 연락처, 깃허브, SNS */
function Contacts() {
  const { email, github, sns } = content.ending.contacts;
  return (
    <div className="card">
      <SectionTitle>연락처</SectionTitle>
      <Field label="이메일" value={email} href={email ? `mailto:${email}` : undefined} />
      <Field label="깃허브" value={github} href={github || undefined} />
      {sns.length ? (
        sns.map((s, i) => <Field key={i} label={s.label || 'SNS'} value={s.url} href={s.url} />)
      ) : (
        <Field label="SNS" value="" />
      )}
    </div>
  );
}

const CARDS = {
  loading: PlayerCard,
  spawn: Interests,
  skills: Inventory,
  gallery: MapGallery,
  quests: QuestLog,
  ending: Contacts,
};

export function StageCards({ stage }) {
  const Comp = CARDS[STAGES[stage].id];
  return <Comp />;
}
