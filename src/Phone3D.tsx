import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { live } from './live';
import rain from './rain.glsl?raw';

type Box = { x: number; y: number; w: number; h: number };
type Layout = { lid: Box; base: Box; lcd: Box; keys: (Box & { id: string; round: boolean })[] };

const FOV = 26;
const OFF = new THREE.Color('#050909');
const LIT = new THREE.Color('#eaf1ee');
const DEPTH = 18;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Reads where the page put the screen and keys, so the model always lines up with them. */
function measure(): Layout | null {
  const box = (element: Element): Box => {
    const r = element.getBoundingClientRect();
    return {
      x: r.x + r.width / 2 - innerWidth / 2,
      y: innerHeight / 2 - r.y - r.height / 2,
      w: r.width,
      h: r.height,
    };
  };
  const find = (part: string) => document.querySelector(`[data-part="${part}"]`);
  const [lid, base, lcd] = [find('lid'), find('base'), find('lcd')];
  if (!lid || !base || !lcd) return null;
  return {
    lid: box(lid),
    base: box(base),
    lcd: box(lcd),
    keys: [...document.querySelectorAll<HTMLElement>('[data-key]')].map((element) => ({
      ...box(element),
      id: element.dataset.key!,
      round: element.dataset.key === 'ok',
    })),
  };
}

function Window() {
  const material = useRef<THREE.ShaderMaterial>(null);
  const { size } = useThree();
  const uniforms = useMemo(
    () => ({
      uTime: { value: 40 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uSpirit: { value: 0 },
    }),
    [],
  );
  useFrame((_, dt) => {
    const u = material.current?.uniforms;
    if (!u) return;
    if (!still()) u.uTime.value += Math.min(dt, 0.1);
    u.uRes.value.set(size.width, size.height);
    u.uSpirit.value += (live.spirit - u.uSpirit.value) * (1 - Math.exp(-1.4 * dt));
    live.spirit *= Math.exp(-0.09 * dt);
  });
  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
        vertexShader="varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }"
        fragmentShader={rain}
      />
    </mesh>
  );
}

const Lacquer = () => (
  <meshPhysicalMaterial
    color="#6a1029"
    roughness={0.34}
    metalness={0.35}
    clearcoat={1}
    clearcoatRoughness={0.09}
    iridescence={0.55}
    iridescenceIOR={1.6}
    iridescenceThicknessMinimum={180}
    iridescenceThicknessMaximum={420}
  />
);
const Metal = () => <meshStandardMaterial color="#c9a68c" metalness={1} roughness={0.28} />;

function Strap({ x, y }: { x: number; y: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (group.current && !still())
      group.current.rotation.z = -0.1 + Math.sin(clock.elapsedTime * 1.7) * 0.06;
  });
  return (
    <group ref={group} position={[x, y, 4]}>
      {Array.from({ length: 13 }, (_, i) => (
        <mesh key={i} position={[0, -5 - i * 6, 0]}>
          <sphereGeometry args={[2.6, 12, 10]} />
          <meshStandardMaterial color={i % 4 === 3 ? '#e8c56a' : '#23454a'} roughness={0.4} />
        </mesh>
      ))}
      <group position={[0, -118, 0]} rotation={[0, 0, 0.12]}>
        <mesh>
          <capsuleGeometry args={[9, 46, 8, 20]} />
          <meshPhysicalMaterial color="#3f7d2c" roughness={0.45} clearcoat={0.6} />
        </mesh>
        {Array.from({ length: 16 }, (_, i) => (
          <mesh
            key={i}
            position={[Math.sin(i * 2.4) * 8.6, -24 + i * 3.1, Math.cos(i * 2.4) * 8.6]}
          >
            <sphereGeometry args={[1.5, 8, 6]} />
            <meshStandardMaterial color="#86b25a" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** One half of the body: a lacquered slab with a soft bevel. `corners` are the top and bottom radii. */
function Shell({ box, corners, z }: { box: Box; corners: [number, number]; z: number }) {
  const geometry = useMemo(() => {
    const bevel = 5;
    const [x, y] = [box.w / 2 - bevel, box.h / 2 - bevel];
    const [top, bottom] = corners.map((radius) => Math.max(1, radius - bevel));
    const shape = new THREE.Shape();
    shape.moveTo(-x + bottom, -y);
    shape.lineTo(x - bottom, -y);
    shape.absarc(x - bottom, -y + bottom, bottom, -Math.PI / 2, 0);
    shape.absarc(x - top, y - top, top, 0, Math.PI / 2);
    shape.absarc(-x + top, y - top, top, Math.PI / 2, Math.PI);
    shape.absarc(-x + bottom, -y + bottom, bottom, Math.PI, Math.PI * 1.5);
    return new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH - bevel * 2,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 6,
      curveSegments: 20,
    });
  }, [box, corners]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} position={[box.x, box.y, z - DEPTH + 5]}>
      <Lacquer />
    </mesh>
  );
}

/** The little outer display: no signal, a stopped clock, and a mail that should not exist. */
function useOuterDisplay() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 288;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => {
    const draw = () => {
      const canvas = texture.image as HTMLCanvasElement;
      const pen = canvas.getContext('2d')!;
      pen.fillStyle = '#04100f';
      pen.fillRect(0, 0, 512, 288);
      pen.textAlign = 'center';
      pen.fillStyle = '#9ff0df';
      pen.font = '128px DotGothic16';
      pen.fillText('23:59', 256, 176);
      pen.font = '44px DotGothic16';
      pen.fillText('圏外　新着メール', 256, 246);
      texture.needsUpdate = true;
    };
    draw();
    document.fonts.load('44px DotGothic16', '圏外新着メール0').then(draw, () => {});
    return () => texture.dispose();
  }, [texture]);
  return texture;
}

const LID: [number, number] = [22, 8];
const BASE: [number, number] = [8, 26];

function Key({ box }: { box: Layout['keys'][number] }) {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    const target = live.pressed.has(box.id) ? -5 : 0;
    if (mesh.current)
      mesh.current.position.z += (target - mesh.current.position.z) * (1 - Math.exp(-30 * dt));
  });
  const depth = 7;
  return (
    <group position={[box.x, box.y, -depth / 2]}>
      <RoundedBox
        ref={mesh}
        args={[box.w, box.h, depth]}
        radius={box.round ? Math.min(box.w, box.h) / 2 - 0.5 : 5}
        smoothness={3}
        scale={box.round ? [1, 1, 0.4] : 1}
      >
        <meshPhysicalMaterial
          color="#2c2229"
          emissive="#1c4f55"
          emissiveIntensity={0.32}
          roughness={0.3}
          clearcoat={0.7}
        />
      </RoundedBox>
    </group>
  );
}

function Phone({ layout, strap, onOpen }: { layout: Layout; strap: boolean; onOpen: () => void }) {
  const { lid, base, lcd, keys } = layout;
  const body = useRef<THREE.Group>(null);
  const cover = useRef<THREE.Group>(null);
  const led = useRef<THREE.MeshBasicMaterial>(null);
  const glass = useRef<THREE.MeshBasicMaterial>(null);
  const outer = useOuterDisplay();
  const glow = useRef<THREE.PointLight>(null);
  const done = useRef(false);
  const hingeY = (lid.y - lid.h / 2 + base.y + base.h / 2) / 2;
  const radius = Math.min(26, lid.w * 0.07);

  useFrame(({ clock, camera }, dt) => {
    const goal = live.target;
    live.open = still() ? goal : live.open + (goal - live.open) * (1 - Math.exp(-4.2 * dt));
    if (Math.abs(goal - live.open) < 0.002) live.open = goal;
    const t = live.open;
    const closed = 1 - t;
    if (cover.current) cover.current.rotation.x = Math.PI * closed;
    if (body.current) {
      const sway = still() ? 0 : Math.sin(clock.elapsedTime * 0.6) * 0.035;
      body.current.rotation.set(closed * (-0.42 + sway), closed * (0.42 + sway), closed * -0.16);
      // While shut, bring the folded half to the middle of the view and a little further away.
      body.current.position.set(0, -base.y * closed, -camera.position.z * 0.42 * closed);
    }
    if (led.current)
      led.current.color.setScalar(still() || Math.sin(clock.elapsedTime * 3) > -0.4 ? 1 : 0.35);
    // The backlight comes up as the lid opens, before the page fades in.
    if (glass.current)
      glass.current.color.lerpColors(OFF, LIT, THREE.MathUtils.smoothstep(t, 0.7, 1));
    if (glow.current) glow.current.intensity = t * lcd.w * lcd.w * 0.5;
    if (t === 1 && !done.current) {
      done.current = true;
      onOpen();
    }
  });

  return (
    <group ref={body}>
      <Shell box={base} corners={BASE} z={-3} />
      <mesh position={[base.x, hingeY, -10]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[9, 9, base.w * 0.72, 32]} />
        <Metal />
      </mesh>
      {keys.map((box) => (
        <Key key={box.id} box={box} />
      ))}
      <group ref={cover} position={[0, hingeY, 1]}>
        <group position={[0, -hingeY, -1]}>
          <Shell box={lid} corners={LID} z={-3} />
          <mesh position={[lcd.x, lcd.y, -1]}>
            <planeGeometry args={[lcd.w + 8, lcd.h + 8]} />
            <meshBasicMaterial color="#050909" />
          </mesh>
          <mesh position={[lcd.x, lcd.y, -0.5]}>
            <planeGeometry args={[lcd.w, lcd.h]} />
            <meshBasicMaterial ref={glass} color="#050909" toneMapped={false} />
          </mesh>
          {/* Outside of the lid, seen while the phone is shut. */}
          <group position={[lid.x, lid.y, -DEPTH - 3.4]} rotation={[Math.PI, 0, 0]}>
            <mesh position={[0, -lid.h * 0.16, 0]}>
              <planeGeometry args={[lid.w * 0.5, lid.w * 0.28]} />
              <meshBasicMaterial ref={led} map={outer} toneMapped={false} />
            </mesh>
            <mesh position={[0, lid.h * 0.2, 0]}>
              <torusGeometry args={[radius, 2.2, 12, 48]} />
              <Metal />
            </mesh>
            <mesh position={[0, lid.h * 0.2, 0.2]}>
              <circleGeometry args={[radius - 2, 40]} />
              <meshPhysicalMaterial
                color="#08161a"
                roughness={0.02}
                clearcoat={1}
                iridescence={1}
              />
            </mesh>
          </group>
        </group>
      </group>
      <pointLight
        ref={glow}
        position={[lcd.x, lcd.y - lcd.h * 0.4, 90]}
        color="#bfeae0"
        distance={lcd.w * 2.4}
      />
      {strap && <Strap x={base.x - base.w / 2 - 6} y={hingeY - 4} />}
    </group>
  );
}

/** Puts one world unit on one CSS pixel at z = 0. */
function PixelCamera() {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const lens = camera as THREE.PerspectiveCamera;
    lens.fov = FOV;
    lens.position.set(0, 0, size.height / 2 / Math.tan((FOV * Math.PI) / 360));
    lens.near = 10;
    lens.far = lens.position.z * 3;
    lens.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

export default function Phone3D({ strap, onOpen }: { strap: boolean; onOpen: () => void }) {
  const [layout, setLayout] = useState<Layout | null>(null);
  const [awake, setAwake] = useState(!document.hidden);
  useEffect(() => {
    const update = () => setLayout(measure());
    const watch = () => setAwake(!document.hidden);
    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    const lid = document.querySelector('[data-part="lid"]');
    if (lid) resize.observe(lid);
    addEventListener('resize', update);
    document.addEventListener('visibilitychange', watch);
    return () => {
      resize.disconnect();
      removeEventListener('resize', update);
      document.removeEventListener('visibilitychange', watch);
    };
  }, []);
  return (
    <Canvas
      className="stage"
      aria-hidden
      dpr={[1, 1.5]}
      frameloop={awake ? 'always' : 'never'}
      gl={{ powerPreference: 'high-performance' }}
    >
      <PixelCamera />
      <Window />
      <ambientLight intensity={0.25} color="#8fc4c4" />
      <directionalLight position={[-400, 500, 700]} intensity={1.5} color="#ffd9b0" />
      <Environment resolution={128} frames={1}>
        <color attach="background" args={['#04090a']} />
        <Lightformer
          form="rect"
          intensity={5}
          color="#ffc182"
          position={[-4, 3, 3]}
          scale={[1.2, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3}
          color="#8fe6da"
          position={[4, 1, 3]}
          scale={[0.6, 6, 1]}
        />
        <Lightformer
          form="circle"
          intensity={1.6}
          color="#ffffff"
          position={[0, 5, 2]}
          scale={2.4}
        />
      </Environment>
      {layout && <Phone layout={layout} strap={strap} onOpen={onOpen} />}
    </Canvas>
  );
}
