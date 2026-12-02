import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

// 박스 여러 개를 InstancedMesh 하나로 그린다 (로우폴리 블록 월드의 기본 단위).
// item: { p: [x,y,z], s: [w,h,d], c: '#hex', r?: yRotation }
export function Voxels({ items, castShadow = true, receiveShadow = true, emissive }) {
  const ref = useRef();

  useLayoutEffect(() => {
    const mesh = ref.current;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();
    const col = new THREE.Color();
    items.forEach((it, i) => {
      e.set(0, it.r || 0, 0);
      q.setFromEuler(e);
      m.compose(pos.set(...it.p), q, scl.set(...it.s));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, col.set(it.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);

  return (
    <instancedMesh
      key={items.length}
      ref={ref}
      args={[undefined, undefined, items.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      frustumCulled={false}
    >
      <boxGeometry />
      <meshStandardMaterial roughness={0.85} flatShading emissive={emissive || '#000'} />
    </instancedMesh>
  );
}

// 작은 헬퍼: 바닥 기준(y = 밑면)으로 박스 정의
export const block = (x, y, z, w, h, d, c, r) => ({ p: [x, y + h / 2, z], s: [w, h, d], c, r });
