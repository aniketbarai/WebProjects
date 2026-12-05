import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { sceneState } from '../sceneState';

// Builds a precision-beveled 3D `<` bracket centered around x = 0, y = 0, z = 0.
function makeBracketGeometry(direction = 1) {
  // Exact 45-degree uniform stroke angle bracket (`<` when direction = 1, `>` when -1).
  const raw = [
    [-0.95, 0],
    [-0.23, 0.72],
    [-0.06, 0.55],
    [-0.61, 0],
    [-0.06, -0.55],
    [-0.23, -0.72],
  ];
  const centerX = -0.505;
  const pts = raw.map(([x, y]) => [(x - centerX) * direction, y]);
  // Flip vertex order when mirroring horizontally to preserve outward winding.
  if (direction < 0) pts.reverse();

  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.03,
    bevelSegments: 4,
    curveSegments: 8,
  });
  geo.translate(0, 0, -0.11);
  geo.computeVertexNormals();
  return geo;
}

// Builds the beveled forward slash `/` at the heart of the `</>` sculpture.
function makeSlashGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0.16, 0.86);
  shape.lineTo(0.38, 0.86);
  shape.lineTo(-0.16, -0.86);
  shape.lineTo(-0.38, -0.86);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.028,
    bevelSegments: 4,
  });
  geo.translate(0, 0, -0.1);
  geo.computeVertexNormals();
  return geo;
}

// Extracts deduplicated vertex coordinates of an icosahedron for neural landmark nodes.
function getIcosahedronVertices(radius) {
  const temp = new THREE.IcosahedronGeometry(radius, 0);
  const pos = temp.attributes.position;
  const seen = new Set();
  const list = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const key = `${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`;
    if (!seen.has(key)) {
      seen.add(key);
      list.push(new THREE.Vector3(x, y, z));
    }
  }
  temp.dispose();
  return list;
}

// Deterministic floating micro-cube coordinates around the developer core.
function makeOrbitCubes(count = 20) {
  return Array.from({ length: count }, (_, i) => {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const radius = 2.05 + (i % 4) * 0.28;
    return {
      base: new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi),
      ),
      speed: 0.35 + (i % 5) * 0.14,
      phase: i * 1.17,
      scale: 0.042 + (i % 3) * 0.018,
    };
  });
}

// Sculptural 3D `</>` Code-Bracket Gyroscope + AI/Vision Neural Icosahedron Lattice.
// Relates directly to full-stack engineering (</>), DevOps/architecture (orbital rings),
// and AI/ML + computer vision landmarks (wireframe lattice + glowing vertices).
function DeveloperCore({ isDarkSurface }) {
  const rootRef = useRef();
  const coreSpinRef = useRef();
  const leftRef = useRef();
  const rightRef = useRef();
  const slashRef = useRef();
  const ringOuterRef = useRef();
  const ringInnerRef = useRef();
  const stackRingRef = useRef();
  const cageRef = useRef();
  const cubesRef = useRef();
  const morphRef = useRef(0.18);

  const targetPosition = useMemo(() => new THREE.Vector3(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const assets = useMemo(() => {
    const leftGeo = makeBracketGeometry(1);
    const rightGeo = makeBracketGeometry(-1);
    const slashGeo = makeSlashGeometry();
    const outerRingGeo = new THREE.TorusGeometry(1.78, 0.022, 16, 128);
    const innerRingGeo = new THREE.TorusGeometry(1.42, 0.014, 12, 96);
    const stackRingGeo = new THREE.TorusGeometry(2.08, 0.008, 8, 120);
    const baseIco = new THREE.IcosahedronGeometry(1.94, 0);
    const cageEdgesGeo = new THREE.EdgesGeometry(baseIco);
    baseIco.dispose();
    const nodeGeo = new THREE.SphereGeometry(0.052, 12, 12);
    const satGeo = new THREE.OctahedronGeometry(0.09, 0);
    const cubeGeo = new THREE.BoxGeometry(1, 1, 1);
    const vertices = getIcosahedronVertices(1.94);
    const cubes = makeOrbitCubes(20);
    return {
      leftGeo,
      rightGeo,
      slashGeo,
      outerRingGeo,
      innerRingGeo,
      stackRingGeo,
      cageEdgesGeo,
      nodeGeo,
      satGeo,
      cubeGeo,
      vertices,
      cubes,
    };
  }, []);

  useEffect(() => () => {
    assets.leftGeo.dispose();
    assets.rightGeo.dispose();
    assets.slashGeo.dispose();
    assets.outerRingGeo.dispose();
    assets.innerRingGeo.dispose();
    assets.stackRingGeo.dispose();
    assets.cageEdgesGeo.dispose();
    assets.nodeGeo.dispose();
    assets.satGeo.dispose();
    assets.cubeGeo.dispose();
  }, [assets]);

  useFrame(({ camera, clock }, delta) => {
    if (!rootRef.current || !coreSpinRef.current) return;
    const dt = Math.min(delta, 0.05);
    const target = sceneState.target;
    const pointer = sceneState.pointer;
    const t = clock.elapsedTime;

    // Follow section scroll waypoint with gentle mouse parallax.
    targetPosition.set(target.x + pointer.x * 0.22, target.y + pointer.y * 0.14, target.z);
    rootRef.current.position.lerp(targetPosition, 1 - Math.exp(-3.0 * dt));
    const nextScale = THREE.MathUtils.damp(rootRef.current.scale.x, target.scale * 0.92, 3.0, dt);
    rootRef.current.scale.setScalar(nextScale);

    morphRef.current = THREE.MathUtils.damp(morphRef.current, target.morph, 2.6, dt);
    const m = morphRef.current;

    // Smoothly orient the `</>` core based on scroll rotation + pointer gaze.
    coreSpinRef.current.rotation.y = THREE.MathUtils.damp(
      coreSpinRef.current.rotation.y,
      -0.28 + Math.sin(t * 0.35) * 0.16 + target.rotation * 0.42 + pointer.x * 0.32,
      2.6,
      dt,
    );
    coreSpinRef.current.rotation.x = THREE.MathUtils.damp(
      coreSpinRef.current.rotation.x,
      0.14 + Math.cos(t * 0.28) * 0.07 - pointer.y * 0.22,
      2.6,
      dt,
    );

    // Explode / breathe `< / >` layers across X & Z as scroll morph peaks.
    const spreadX = 0.86 + m * 0.28 + Math.sin(t * 0.9) * 0.03;
    const spreadZ = 0.14 + m * 0.34;
    if (leftRef.current && rightRef.current && slashRef.current) {
      leftRef.current.position.set(-spreadX, Math.sin(t * 0.85) * 0.04, spreadZ);
      rightRef.current.position.set(spreadX, -Math.sin(t * 0.85) * 0.04, -spreadZ);
      slashRef.current.position.set(0, Math.cos(t * 0.7) * 0.03, 0);
      slashRef.current.rotation.z = Math.sin(t * 0.5) * 0.04;
    }

    // Precision gyroscopic rings orbiting on distinct axes.
    if (ringOuterRef.current) {
      ringOuterRef.current.rotation.x = 1.08 + Math.sin(t * 0.24) * 0.18 + m * 0.25;
      ringOuterRef.current.rotation.y = t * 0.22 + target.rotation * 0.18;
      ringOuterRef.current.rotation.z = 0.35;
    }
    if (ringInnerRef.current) {
      ringInnerRef.current.rotation.x = -0.82 + Math.cos(t * 0.3) * 0.16;
      ringInnerRef.current.rotation.y = -t * 0.31 - target.rotation * 0.24;
      ringInnerRef.current.rotation.z = -0.5;
    }
    if (stackRingRef.current) {
      stackRingRef.current.rotation.x = Math.PI * 0.46 + pointer.y * 0.12;
      stackRingRef.current.rotation.z = -t * 0.14;
      const ringScale = 0.96 + m * 0.14;
      stackRingRef.current.scale.setScalar(ringScale);
    }

    // Outer AI / computer-vision wireframe icosahedron gently breathing.
    if (cageRef.current) {
      cageRef.current.rotation.y = -t * 0.09 + target.rotation * 0.12;
      cageRef.current.rotation.x = t * 0.06;
      const cageScale = 0.94 + m * 0.16;
      cageRef.current.scale.setScalar(cageScale);
    }

    // Floating micro data-node cubes via a single instanced draw call.
    if (cubesRef.current) {
      for (let i = 0; i < assets.cubes.length; i++) {
        const c = assets.cubes[i];
        const drift = 1 + m * 0.18 + Math.sin(t * c.speed + c.phase) * 0.06;
        dummy.position.set(
          c.base.x * drift,
          c.base.y * drift + Math.sin(t * c.speed * 1.2 + c.phase) * 0.1,
          c.base.z * drift,
        );
        dummy.rotation.set(t * c.speed, t * c.speed * 0.7, c.phase);
        dummy.scale.setScalar(c.scale);
        dummy.updateMatrix();
        cubesRef.current.setMatrixAt(i, dummy.matrix);
      }
      cubesRef.current.instanceMatrix.needsUpdate = true;
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, target.cameraX + pointer.x * 0.08, 2.2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, target.cameraY + pointer.y * 0.06, 2.2, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, target.cameraZ, 2.2, dt);
    camera.lookAt(0, 0, 0);
  });

  const slashColor = isDarkSurface ? '#f5f2eb' : '#1e1d19';
  const wireColor = isDarkSurface ? '#ff8b5c' : '#171714';
  const wireOpacity = isDarkSurface ? 0.24 : 0.16;
  const secondaryRingColor = isDarkSurface ? '#e8e3d9' : '#2a2925';

  return (
    <Float speed={0.9} rotationIntensity={0.05} floatIntensity={0.14} floatingRange={[-0.08, 0.08]}>
      <group ref={rootRef} position={[2.45, 0.5, -0.5]}>
        {/* Central beveled `</>` code brackets */}
        <group ref={coreSpinRef}>
          <mesh ref={leftRef} geometry={assets.leftGeo} position={[-0.9, 0, 0.14]}>
            <meshPhysicalMaterial
              color="#ff4d00"
              roughness={0.22}
              metalness={0.34}
              clearcoat={0.85}
              clearcoatRoughness={0.14}
            />
          </mesh>
          <mesh ref={slashRef} geometry={assets.slashGeo}>
            <meshPhysicalMaterial
              color={slashColor}
              roughness={0.28}
              metalness={0.55}
              clearcoat={0.65}
              clearcoatRoughness={0.18}
            />
          </mesh>
          <mesh ref={rightRef} geometry={assets.rightGeo} position={[0.9, 0, -0.14]}>
            <meshPhysicalMaterial
              color="#ff4d00"
              roughness={0.22}
              metalness={0.34}
              clearcoat={0.85}
              clearcoatRoughness={0.14}
            />
          </mesh>
        </group>

        {/* Gyroscopic architecture orbital rings + orbiting satellite markers */}
        <group ref={ringOuterRef}>
          <mesh geometry={assets.outerRingGeo}>
            <meshStandardMaterial color="#ff5d1a" roughness={0.3} metalness={0.55} />
          </mesh>
          <mesh geometry={assets.satGeo} position={[1.78, 0, 0]}>
            <meshStandardMaterial color="#ff4d00" emissive="#ff4d00" emissiveIntensity={0.45} roughness={0.2} />
          </mesh>
          <mesh geometry={assets.satGeo} position={[-1.78, 0, 0]} scale={0.75}>
            <meshStandardMaterial color={secondaryRingColor} roughness={0.3} metalness={0.6} />
          </mesh>
        </group>

        <group ref={ringInnerRef}>
          <mesh geometry={assets.innerRingGeo}>
            <meshStandardMaterial
              color={secondaryRingColor}
              roughness={0.35}
              metalness={0.6}
              transparent
              opacity={0.78}
            />
          </mesh>
          <mesh geometry={assets.satGeo} position={[0, 1.42, 0]} scale={0.68}>
            <meshStandardMaterial color="#ff4d00" roughness={0.25} metalness={0.4} />
          </mesh>
        </group>

        <mesh ref={stackRingRef} geometry={assets.stackRingGeo}>
          <meshBasicMaterial color="#ff4d00" transparent opacity={0.32} />
        </mesh>

        {/* Wireframe geodesic AI / Computer Vision landmark lattice */}
        <group ref={cageRef}>
          <lineSegments geometry={assets.cageEdgesGeo}>
            <lineBasicMaterial color={wireColor} transparent opacity={wireOpacity} />
          </lineSegments>
          {assets.vertices.map((vec, i) => (
            <mesh key={i} geometry={assets.nodeGeo} position={vec}>
              <meshStandardMaterial
                color={i % 3 === 0 ? '#ff4d00' : secondaryRingColor}
                roughness={0.3}
                metalness={0.4}
                transparent
                opacity={i % 3 === 0 ? 0.85 : 0.45}
              />
            </mesh>
          ))}
        </group>

        {/* Orbiting micro pixel/data cubes */}
        <instancedMesh ref={cubesRef} args={[assets.cubeGeo, undefined, assets.cubes.length]}>
          <meshStandardMaterial color="#ff5e1a" roughness={0.35} metalness={0.35} transparent opacity={0.65} />
        </instancedMesh>
      </group>
    </Float>
  );
}

export default function ThreeScene({ onReady, paused, isDarkSurface = false }) {
  const [active, setActive] = useState(true);

  useEffect(() => {
    const main = document.getElementById('site-main');
    let visible = true;
    const update = () => setActive(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    if (main) observer.observe(main);
    document.addEventListener('visibilitychange', update);
    const pointer = event => {
      sceneState.pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
      sceneState.pointer.y = (0.5 - event.clientY / window.innerHeight) * 2;
    };
    const resetPointer = () => {
      sceneState.pointer.x = 0;
      sceneState.pointer.y = 0;
    };
    window.addEventListener('pointermove', pointer, { passive: true });
    window.addEventListener('blur', resetPointer);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('pointermove', pointer);
      window.removeEventListener('blur', resetPointer);
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 2]}
      style={{ pointerEvents: 'none' }}
      camera={{ position: [0, 0, 8], fov: 40, near: 0.1, far: 40 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      frameloop={active && !paused ? 'always' : 'never'}
      onCreated={onReady}
    >
      <ambientLight intensity={isDarkSurface ? 1.15 : 1.05} />
      <directionalLight position={[-4, 6, 5]} intensity={2.7} color="#ffffff" />
      <directionalLight position={[5, -3, 4]} intensity={1.5} color="#ffb38f" />
      <pointLight position={[0, 2.5, 4]} intensity={1.1} color="#ff6a2b" />
      <DeveloperCore isDarkSurface={isDarkSurface} />
    </Canvas>
  );
}
