"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useState, useEffect } from "react";
import { ShaderMaterial } from "three";

// Low-resolution animated vapour behind the foreground cutouts. The rest of
// the scene lives in HTML so the descent also works without a GL context.
const fragmentShader = `
varying vec2 vUv;
uniform float time;
float hash(vec2 p) {
  vec3 p3 = fract(p.xyx * .1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i=floor(p), u=fract(p);
  u=u*u*(3.-2.*u);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
void main() {
  vec2 p = vUv * vec2(8.,5.);
  p.x += time * .054;
  float n = .54*noise(p)+.27*noise(p*2.4-time*.032)+.125*noise(p*5.)+.065*noise(p*11.);
  float band = smoothstep(.0,.4,vUv.y)*(1.-smoothstep(.48,.96,vUv.y+n*.18));
  gl_FragColor = vec4(.88,.90,.93,band*smoothstep(.27,.8,n)*.38);
}`;

function CloudBank() {
  const material = useRef<ShaderMaterial>(null);
  useFrame(({ clock }) => {
    if (material.current)
      material.current.uniforms.time.value = clock.elapsedTime;
  });
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        transparent
        depthWrite={false}
        uniforms={{ time: { value: 0 } }}
        fragmentShader={fragmentShader}
        vertexShader="varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}"
      />
    </mesh>
  );
}

function RenderPacer() {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const id = setInterval(() => invalidate(), 33);
    return () => clearInterval(id);
  }, [invalidate]);
  return null;
}

export default function ClientHero() {
  const host = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [mobile, setMobile] = useState(
    () => matchMedia("(max-width: 767px)").matches,
  );
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const phone = matchMedia("(max-width: 767px)");
    let visible = false;
    let supported: boolean | undefined;
    const sync = () => {
      const run = visible && !document.hidden && !reduce.matches;
      if (run && supported === undefined) {
        const gl = document.createElement("canvas").getContext("webgl2");
        supported = !!gl;
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      }
      setMobile(phone.matches);
      setActive(run && !!supported);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    phone.addEventListener("change", sync);
    reduce.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      phone.removeEventListener("change", sync);
      reduce.removeEventListener("change", sync);
    };
  }, []);
  return (
    <div ref={host} className="vapour">
      {active && (
        <Canvas
          gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
          dpr={mobile ? 0.6 : 0.8}
          frameloop={mobile ? "demand" : "always"}
        >
          {mobile && <RenderPacer />}
          <CloudBank />
        </Canvas>
      )}
    </div>
  );
}
