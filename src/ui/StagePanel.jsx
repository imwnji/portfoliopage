import { STAGES } from '../data/stages';
import { useWorld } from '../lib/store';
import { DialogBox } from './DialogBox';
import { StageCards, dialogFor } from './StageContent';

// 3D 모드: 캐릭터가 스테이지에 도착하면 대화창 + 카드가 게임 UI처럼 나타난다
export function StagePanel({ started }) {
  const stage = useWorld((s) => s.stage);
  const arrived = useWorld((s) => s.arrived);
  const progress = useWorld((s) => s.progress);
  const st = STAGES[stage];
  const visible = started && arrived;

  return (
    <>
      <aside className={`stage-panel ${visible ? 'visible' : ''}`} aria-hidden={!visible} key={stage}>
        <div className="stage-panel-head">
          <span className="stage-panel-no" style={{ background: st.color }}>
            {String(stage).padStart(2, '0')}
          </span>
          <div>
            <h2 className="stage-panel-title">{st.name}</h2>
            <p className="stage-panel-theme">{st.theme}</p>
          </div>
        </div>
        {st.speaker && <DialogBox speaker={st.speaker} color={st.color} text={dialogFor(st.id)} active={visible} />}
        <div className="stage-panel-cards">
          <StageCards stage={stage} />
        </div>
      </aside>
      <div className={`scroll-hint ${started && progress < 0.015 ? 'visible' : ''}`} aria-hidden="true">
        <span>SCROLL</span>
        <i />
      </div>
    </>
  );
}
