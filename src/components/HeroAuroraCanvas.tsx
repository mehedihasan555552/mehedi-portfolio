'use client'
import { useEffect, useRef, memo } from 'react'
import { useTheme } from '@/context/ThemeContext'

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`

const FRAG_SRC = `
precision mediump float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_res;
uniform vec2 u_mouse;
uniform float u_light;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(1.0, u_res.y);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

  float t = u_time * 0.16;
  vec2 m = (u_mouse - 0.5) * 0.28;

  // Domain-warped silky fluid ribbons
  vec2 q = vec2(
    fbm(p * 1.45 + vec2(t * 0.6, -t * 0.4) + m),
    fbm(p * 1.45 + vec2(-t * 0.5, t * 0.55) - m * 0.6)
  );
  float f = fbm(p * 1.65 + 1.85 * q + vec2(t * 0.35, -t * 0.25));

  // Diagonal silk wave intensity weighted slightly toward top-right & center
  float silk = smoothstep(0.22, 0.88, f);
  float ridge = pow(clamp(1.0 - abs(f - 0.52) * 3.1, 0.0, 1.0), 2.0);
  float rightAura = exp(-length((uv - vec2(0.72, 0.62)) * vec2(1.3, 1.5)) * 1.75);

  // Dark palette: cosmic midnight -> royal indigo -> electric violet -> cyan silk -> magenta sheen
  vec3 dBase    = vec3(0.02, 0.02, 0.065);
  vec3 dIndigo  = vec3(0.26, 0.27, 0.78);
  vec3 dViolet  = vec3(0.56, 0.32, 0.96);
  vec3 dCyan    = vec3(0.10, 0.74, 0.92);
  vec3 dMagenta = vec3(0.84, 0.28, 0.66);

  vec3 darkCol = mix(dBase, dIndigo, silk * 0.96);
  darkCol = mix(darkCol, dViolet, clamp(q.x * 1.05 + rightAura * 0.45, 0.0, 1.0) * 0.72);
  darkCol = mix(darkCol, dCyan, clamp(ridge * 0.72 + q.y * 0.35, 0.0, 1.0) * 0.68);
  darkCol = mix(darkCol, dMagenta, clamp(rightAura * ridge * 0.85, 0.0, 1.0) * 0.46);

  // Fade cleanly into cosmic midnight at bottom & far left edge
  float darkMask = smoothstep(0.02, 0.36, uv.y) * (0.48 + 0.52 * smoothstep(-0.1, 0.75, uv.x));
  darkCol = mix(vec3(0.02, 0.02, 0.063), darkCol, darkMask);

  // Light palette: pearlescent alabaster -> vibrant pastel lavender -> cyan -> rose mist
  vec3 lBase    = vec3(0.973, 0.976, 1.0);
  vec3 lIndigo  = vec3(0.81, 0.83, 0.99);
  vec3 lViolet  = vec3(0.85, 0.78, 0.99);
  vec3 lCyan    = vec3(0.79, 0.95, 1.0);
  vec3 lRose    = vec3(0.98, 0.85, 0.94);

  vec3 lightCol = mix(lBase, lIndigo, silk * 0.88);
  lightCol = mix(lightCol, lViolet, clamp(q.x * 0.85 + rightAura * 0.45, 0.0, 1.0) * 0.68);
  lightCol = mix(lightCol, lCyan, ridge * 0.58);
  lightCol = mix(lightCol, lRose, clamp(rightAura * ridge * 0.75, 0.0, 1.0) * 0.45);
  float lightMask = smoothstep(0.04, 0.40, uv.y) * (0.38 + 0.62 * smoothstep(0.05, 0.78, uv.x));
  lightCol = mix(lBase, lightCol, lightMask);

  vec3 col = mix(darkCol, lightCol, u_light);
  gl_FragColor = vec4(col, 1.0);
}
`

function HeroAuroraCanvasComponent() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { theme } = useTheme()
  const isLightRef = useRef(theme === 'light')

  useEffect(() => {
    isLightRef.current = theme === 'light'
  }, [theme])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: false })
    if (!gl) return

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)
      if (!sh) return null
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh)
        return null
      }
      return sh
    }

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC)
    if (!vs || !fs) return

    const prog = gl.createProgram()
    if (!prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)

    const aPos = gl.getAttribLocation(prog, 'a_pos')
    const uTime = gl.getUniformLocation(prog, 'u_time')
    const uRes = gl.getUniformLocation(prog, 'u_res')
    const uMouse = gl.getUniformLocation(prog, 'u_mouse')
    const uLight = gl.getUniformLocation(prog, 'u_light')

    gl.useProgram(prog)
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    let width = 0
    let height = 0
    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      // Low internal resolution (0.55x) makes the fluid silk naturally creamy and ultra-fast (<0.4ms GPU)
      const scale = Math.min(window.devicePixelRatio || 1, 1) * 0.65
      width = Math.max(320, Math.floor((rect?.width || window.innerWidth) * scale))
      height = Math.max(240, Math.floor((rect?.height || 860) * scale))
      canvas.width = width
      canvas.height = height
      gl.viewport(0, 0, width, height)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    const mouse = { x: 0.65, y: 0.55, tx: 0.65, ty: 0.55 }
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / Math.max(1, window.innerWidth)
      mouse.ty = 1 - e.clientY / Math.max(1, window.innerHeight)
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    let animId = 0
    let isInView = true
    let lightBlend = isLightRef.current ? 1 : 0
    const start = performance.now()
    let lastDraw = 0

    const render = (now: number) => {
      if (!isInView) return
      if (!prefersReduced && now - lastDraw < 30) {
        animId = requestAnimationFrame(render)
        return
      }
      lastDraw = now

      mouse.x += (mouse.tx - mouse.x) * 0.05
      mouse.y += (mouse.ty - mouse.y) * 0.05
      const targetLight = isLightRef.current ? 1 : 0
      lightBlend += (targetLight - lightBlend) * 0.14

      gl.uniform1f(uTime, (now - start) * 0.001)
      gl.uniform2f(uRes, width, height)
      gl.uniform2f(uMouse, mouse.x, mouse.y)
      gl.uniform1f(uLight, lightBlend)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

      if (!prefersReduced) {
        animId = requestAnimationFrame(render)
      }
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting
        if (isInView) {
          cancelAnimationFrame(animId)
          animId = requestAnimationFrame(render)
        } else {
          cancelAnimationFrame(animId)
        }
      },
      { threshold: 0.01 }
    )
    obs.observe(canvas)

    return () => {
      obs.disconnect()
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
      {/* CSS Fallback Silk Aura (visible instantaneously before WebGL paints) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 60% at 75% 25%, rgb(var(--accent-rgb) / 0.34), transparent 70%), radial-gradient(50% 50% at 45% 40%, rgb(var(--cyber-rgb) / 0.18), transparent 65%)',
        }}
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover"
      />
      {/* Masked micro dot grid over Hero */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
          maskImage: 'radial-gradient(ellipse 80% 70% at 60% 35%, #000 10%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 60% 35%, #000 10%, transparent 78%)',
        }}
      />
      {/* Seamless bottom fade into pure canvas background */}
      <div
        className="absolute inset-x-0 bottom-0 h-44"
        style={{ background: 'linear-gradient(to bottom, transparent, var(--bg))' }}
      />
    </div>
  )
}

export default memo(HeroAuroraCanvasComponent)
