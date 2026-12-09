// 2D 모드용 블록 일러스트 (SVG). 3D 월드의 각 스테이지를 평면으로 옮긴 것.
import content from '../data/content.json';

const PORTALS = ['#8f7bff', '#4cc3ff', '#ff8a4c', '#5ccf6b'].slice(0, Math.min(4, Math.max(3, content.gallery.maps.length || 4)));
const R = ({ x, y, w, h, c }) => <rect x={x} y={y} width={w} height={h} fill={c} />;

function Sky({ children, top = '#9fdcff', bottom = '#d7f0ff' }) {
  return (
    <svg viewBox="0 0 320 160" className="illu" aria-hidden="true" shapeRendering="crispEdges">
      <defs>
        <linearGradient id={`sky${top.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="320" height="160" fill={`url(#sky${top.slice(1)})`} />
      <R x={30} y={22} w={40} h={10} c="#fff" />
      <R x={40} y={14} w={20} h={8} c="#fff" />
      <R x={240} y={30} w={44} h={10} c="#fff" />
      <rect y="132" width="320" height="28" fill="#5cc4f0" />
      {children}
    </svg>
  );
}

function Avatar({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <R x={0} y={0} w={14} h={13} c="#f6cfa8" />
      <R x={-1} y={-3} w={16} h={5} c="#2b2140" />
      <R x={3} y={5} w={2} h={3} c="#2b2140" />
      <R x={9} y={5} w={2} h={3} c="#2b2140" />
      <R x={-1} y={13} w={16} h={14} c="#27b5a5" />
      <R x={-6} y={13} w={5} h={12} c="#27b5a5" />
      <R x={15} y={13} w={5} h={12} c="#27b5a5" />
      <R x={0} y={27} w={6} h={12} c="#34406b" />
      <R x={8} y={27} w={6} h={12} c="#34406b" />
    </g>
  );
}

const scenes = [
  // 0 로딩
  () => (
    <Sky>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <R key={i} x={104 + i * 16} y={110} w={15} h={14} c={i % 2 ? '#fff4d1' : '#ffcf4a'} />
      ))}
      <R x={150} y={124} w={15} h={14} c="#c9a24a" />
      <R x={136} y={52} w={15} h={14} c="#5ccf6b" />
      <R x={170} y={38} w={15} h={14} c="#ff8a4c" />
      <R x={196} y={64} w={15} h={14} c="#8f7bff" />
      <Avatar x={153} y={71} />
    </Sky>
  ),
  // 1 마을 광장
  () => (
    <Sky>
      <R x={0} y={112} w={320} h={22} c="#6cc75a" />
      <R x={30} y={72} w={50} h={40} c="#f4efe6" />
      <R x={24} y={62} w={62} h={12} c="#e2574c" />
      <R x={36} y={52} w={38} h={10} c="#e2574c" />
      <R x={50} y={92} w={12} h={20} c="#8a5a3a" />
      <R x={230} y={76} w={50} h={36} c="#ffe2b8" />
      <R x={224} y={66} w={62} h={12} c="#4c7be2" />
      <R x={236} y={56} w={38} h={10} c="#4c7be2" />
      <R x={110} y={100} w={40} h={12} c="#a9b1bd" />
      <R x={116} y={96} w={28} h={6} c="#4fb6ea" />
      <R x={126} y={80} w={8} h={20} c="#a9b1bd" />
      <R x={192} y={80} w={8} h={32} c="#8a5a3a" />
      <R x={180} y={60} w={32} h={24} c="#3fae4f" />
      <Avatar x={156} y={73} />
    </Sky>
  ),
  // 2 훈련장
  () => (
    <Sky top="#ffd9a8" bottom="#fff0dc">
      <R x={0} y={112} w={320} h={22} c="#c99a64" />
      {[20, 50, 80, 230, 260, 290].map((x) => (
        <R key={x} x={x} y={96} w={5} h={16} c="#8a5a3a" />
      ))}
      <R x={20} y={100} w={75} h={3} c="#b07a4f" />
      <R x={230} y={100} w={65} h={3} c="#b07a4f" />
      <R x={100} y={50} w={12} h={62} c="#8a5a3a" />
      <R x={84} y={64} w={16} h={6} c="#8a5a3a" />
      <R x={112} y={56} w={16} h={6} c="#8a5a3a" />
      <R x={78} y={58} w={10} h={10} c="#ffcf4a" />
      <R x={126} y={48} w={10} h={10} c="#4cc3ff" />
      <R x={100} y={36} w={12} h={12} c="#ff5f7e" />
      <R x={214} y={74} w={4} h={38} c="#8a5a3a" />
      <R x={206} y={80} w={20} h={20} c="#e8c46a" />
      <R x={209} y={66} w={14} h={14} c="#e8c46a" />
      <R x={212} y={86} w={8} h={8} c="#e2574c" />
      <Avatar x={156} y={73} />
    </Sky>
  ),
  // 3 포털 섬
  () => (
    <Sky top="#b9b0ff" bottom="#e4e0ff">
      <R x={30} y={112} w={260} h={20} c="#f0d79a" />
      <R x={40} y={108} w={240} h={6} c="#6cc75a" />
      {PORTALS.map((c, i) => (
        <g key={c} transform={`translate(${160 - (PORTALS.length * 64 - 22) / 2 + i * 64} 52)`}>
          <R x={0} y={0} w={8} h={56} c="#7b8494" />
          <R x={34} y={0} w={8} h={56} c="#7b8494" />
          <R x={0} y={-6} w={42} h={8} c="#7b8494" />
          <R x={8} y={2} w={26} h={54} c={c} />
        </g>
      ))}
    </Sky>
  ),
  // 4 성장 계단
  () => (
    <Sky top="#9fe6ff" bottom="#e1f7ff">
      {Array.from({ length: 9 }).map((_, i) => (
        <R key={i} x={40 + i * 28} y={124 - i * 11} w={30} h={12 + i * 11} c={`hsl(${210 - i * 18} 55% 62%)`} />
      ))}
      {[1, 4, 7].map((i) => (
        <g key={i}>
          <R x={52 + i * 28} y={92 - i * 11} w={3} h={22} c="#8a5a3a" />
          <R x={55 + i * 28} y={92 - i * 11} w={12} h={8} c={`hsl(${210 - i * 18} 70% 55%)`} />
        </g>
      ))}
      <Avatar x={150} y={47} />
    </Sky>
  ),
  // 5 정상
  () => (
    <Sky top="#ffb3c4" bottom="#ffe6ec">
      <R x={110} y={88} w={100} h={46} c="#7b8494" />
      <R x={104} y={82} w={112} h={8} c="#6cc75a" />
      <R x={128} y={30} w={4} h={52} c="#e9e9f0" />
      <R x={126} y={24} w={8} h={8} c="#ffcf4a" />
      <R x={132} y={34} w={30} h={18} c="#ff5f7e" />
      <R x={186} y={70} w={16} h={12} c="#c9862c" />
      <Avatar x={160} y={43} />
    </Sky>
  ),
];

export function Illustration({ stage }) {
  const Scene = scenes[stage];
  return <Scene />;
}
