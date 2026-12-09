import { useState } from 'react';
import content from '../data/content.json';
import { STAGES } from '../data/stages';
import { ProjectModal } from './ProjectModal';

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

// 비어 있을 때만 빈 슬롯으로 채운다
const pad = (arr, n) => (arr.length ? arr : Array(n).fill(null));
const isExternal = (url) => /^(https?:|mailto:)/.test(url || '');

function Field({ label, value, href }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      {value ? (
        href ? (
          <a className="field-value" href={href} target={isExternal(href) && !href.startsWith('mailto:') ? '_blank' : undefined} rel="noreferrer">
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
        <SectionTitle>기본 정보</SectionTitle>
        <Field label="이름" value={name} />
        <Field label="한 줄 소개" value={tagline} />
      </div>
    </div>
  );
}

/* 1. 스폰 지점: 관심 분야 */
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

/* 2. 스킬 트리: 도구와 기술 인벤토리 (칸을 누르면 설명) */
function Level({ value }) {
  return (
    <span className="slot-level" aria-label={`숙련도 ${value}/5`}>
      {Array.from({ length: 5 }).map((_, k) => (
        <i key={k} className={k < value ? 'on' : ''} />
      ))}
    </span>
  );
}

function InventoryGrid({ label, items, min, offset, sel, setSel, showLevels }) {
  const slots = [...items, ...Array(Math.max(0, min - items.length)).fill(null)];
  return (
    <>
      <div className="inventory-label">{label}</div>
      <div className="inventory" role="listbox" aria-label={label}>
        {slots.map((tool, i) =>
          tool ? (
            <button
              type="button"
              role="option"
              aria-selected={sel === offset + i}
              className={`slot slot-filled ${sel === offset + i ? 'selected' : ''}`}
              key={i}
              onClick={() => setSel(offset + i)}
            >
              {tool.icon ? (
                <span className="slot-icon">
                  <img src={tool.icon} alt="" />
                </span>
              ) : (
                <span className="slot-initial">{tool.abbr || tool.name?.[0]}</span>
              )}
              <span className="slot-name">{tool.name}</span>
              {showLevels && tool.level ? <Level value={tool.level} /> : null}
            </button>
          ) : (
            <div className="slot" key={i} aria-label="빈 슬롯" />
          )
        )}
      </div>
    </>
  );
}

function Inventory() {
  const { tools, available = [], showLevels } = content.skills;
  const [sel, setSel] = useState(0);
  const all = [...tools, ...available];
  const cur = all[sel];
  return (
    <div className="card">
      <SectionTitle count={`${all.length}`}>도구와 기술</SectionTitle>
      <InventoryGrid
        label="프로젝트에 쓴 기술"
        items={tools}
        min={8}
        offset={0}
        sel={sel}
        setSel={setSel}
        showLevels={showLevels}
      />
      {available.length > 0 && (
        <InventoryGrid
          label="사용 가능한 도구"
          items={available}
          min={4}
          offset={tools.length}
          sel={sel}
          setSel={setSel}
          showLevels={showLevels}
        />
      )}
      {cur && (
        <div className="item-detail" aria-live="polite">
          <div className="item-detail-head">
            <span className="item-detail-name">{cur.name}</span>
            {showLevels && cur.level ? <Level value={cur.level} /> : null}
          </div>
          <p>{cur.description}</p>
        </div>
      )}
    </div>
  );
}

/* 3. 월드 갤러리: 대표 프로젝트 + 상세 창 */
export const PORTAL_COLORS = ['#8f7bff', '#4cc3ff', '#ff8a4c', '#5ccf6b'];

function MapGallery() {
  const maps = content.gallery.maps;
  const [open, setOpen] = useState(null);
  const list = pad(maps, 3).slice(0, 4);

  return (
    <div className="card">
      <SectionTitle count={`${maps.length}/${Math.max(3, maps.length)}`}>프로젝트 목록</SectionTitle>
      <div className="maps">
        {list.map((m, i) => (
          <article className={`map-card ${m ? '' : 'map-empty'}`} key={i} style={{ '--portal': PORTAL_COLORS[i] }}>
            <div className={`map-thumb ${m?.imageFit === 'contain' ? 'fit-contain' : ''}`}>
              {m?.image ? <img src={m.image} alt="" loading="lazy" /> : <span className="map-portal-label">PORTAL {i + 1}</span>}
            </div>
            <div className="map-body">
              {m ? (
                <>
                  <h3 className="map-title">
                    <span className="map-no">{String(i + 1).padStart(2, '0')}</span> {m.title}
                  </h3>
                  <div className="tags">
                    {m.badge && <span className="tag tag-badge">{m.badge}</span>}
                    <span className="tag">{m.engine}</span>
                  </div>
                  <p className="map-desc">{m.description}</p>
                  <div className="map-actions">
                    {isExternal(m.link) ? (
                      <a className="btn-primary btn-sm" href={m.link} target="_blank" rel="noreferrer">
                        {m.linkLabel || '열기'} ↗
                      </a>
                    ) : (
                      <a
                        className="btn-primary btn-sm"
                        href={m.link || '#'}
                        onClick={(e) => {
                          e.preventDefault();
                          setOpen(i);
                        }}
                      >
                        {m.linkLabel || '자세히 보기'}
                      </a>
                    )}
                    {m.detail && isExternal(m.link) && (
                      <button type="button" className="btn-ghost btn-sm" onClick={() => setOpen(i)}>
                        자세히 보기
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <Field label="프로젝트" value="" />
                  <Field label="플랫폼·기술" value="" />
                </>
              )}
            </div>
          </article>
        ))}
      </div>
      {open !== null && maps[open] && <ProjectModal project={maps[open]} color={PORTAL_COLORS[open]} onClose={() => setOpen(null)} />}
    </div>
  );
}

/* 4. 퀘스트 로그: 수상·활동·학습 이력 + 작업 방식 + 다음 퀘스트 */
const QUEST_TYPES = { 수상: 'award', 활동: 'activity', 학습: 'study' };
function QuestLog() {
  const { logs, workStyle = [], nextQuests = [] } = content.quests;
  return (
    <>
      <div className="card">
        <SectionTitle count={logs.length}>수상·활동·학습 이력</SectionTitle>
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
                <span className="quest-check" aria-label="완료">
                  ✓
                </span>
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
      {workStyle.length > 0 && (
        <div className="card">
          <SectionTitle>나의 작업 방식</SectionTitle>
          <ul className="traits">
            {workStyle.map((w) => (
              <li key={w.label}>
                <b>{w.label}</b>
                <p>{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
      {nextQuests.length > 0 && (
        <div className="card">
          <SectionTitle>앞으로의 목표</SectionTitle>
          <ol className="next-quests">
            {nextQuests.map((q, i) => (
              <li key={q.label}>
                <span className="next-no">{i + 1}</span>
                <div>
                  <b>{q.label}</b>
                  <p>{q.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </>
  );
}

/* 5. 엔딩: 이메일, 깃허브, 메일 보내기 버튼만 (대화창·제목 없음, SNS는 값이 있을 때만) */
function Contacts() {
  const { contacts, cta } = content.ending;
  const { email, github, githubLabel, links = [], sns } = contacts;
  return (
    <div className="card contact-card">
      <Field label="이메일" value={email} href={email ? `mailto:${email}` : undefined} />
      <Field label="깃허브" value={githubLabel || github} href={github || undefined} />
      {links.map((l, i) => (
        <Field key={i} label={l.label} value={l.text || l.url} href={l.url} />
      ))}
      {sns.map((s, i) => (
        <Field key={i} label={s.label || 'SNS'} value={s.url} href={s.url} />
      ))}
      {cta?.url && (
        <a className="btn-primary btn-block" href={cta.url}>
          ✉ {cta.label}
        </a>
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
