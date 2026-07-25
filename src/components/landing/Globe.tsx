/**
 * JiTe² Globe — adapted from Originkit Globe component.
 * Removes "use client" (Next.js), adapts Three.js r185 API,
 * and applies JiTe² dark cinematic theme.
 */
import { useEffect, useRef, type CSSProperties } from "react";
import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  SphereGeometry,
  MeshBasicMaterial,
  Color,
  Mesh,
  Group,
  InstancedMesh,
  Matrix4,
  Raycaster,
  Vector2,
  TubeGeometry,
  CatmullRomCurve3,
  Vector3,
  CanvasTexture,
} from "three";
import { geoEquirectangular, geoPath } from "d3-geo";

// ── Helpers ─────────────────────────────────────────────────────────────────

type Rgba = { r: number; g: number; b: number; a: number };

function parseColorToRgba(input: string): Rgba {
  if (!input || input.trim() === "") return { r: 0, g: 0, b: 0, a: 0 };
  const str = input.trim();
  const rgbaMatch = str.match(
    /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)/i,
  );
  if (rgbaMatch) {
    return {
      r: Math.max(0, Math.min(255, parseFloat(rgbaMatch[1]))) / 255,
      g: Math.max(0, Math.min(255, parseFloat(rgbaMatch[2]))) / 255,
      b: Math.max(0, Math.min(255, parseFloat(rgbaMatch[3]))) / 255,
      a:
        rgbaMatch[4] !== undefined
          ? Math.max(0, Math.min(1, parseFloat(rgbaMatch[4])))
          : 1,
    };
  }
  const hex = str.replace(/^#/, "");
  if (hex.length === 8)
    return {
      r: parseInt(hex.slice(0, 2), 16) / 255,
      g: parseInt(hex.slice(2, 4), 16) / 255,
      b: parseInt(hex.slice(4, 6), 16) / 255,
      a: parseInt(hex.slice(6, 8), 16) / 255,
    };
  if (hex.length === 6)
    return {
      r: parseInt(hex.slice(0, 2), 16) / 255,
      g: parseInt(hex.slice(2, 4), 16) / 255,
      b: parseInt(hex.slice(4, 6), 16) / 255,
      a: 1,
    };
  if (hex.length === 3)
    return {
      r: parseInt(hex[0] + hex[0], 16) / 255,
      g: parseInt(hex[1] + hex[1], 16) / 255,
      b: parseInt(hex[2] + hex[2], 16) / 255,
      a: 1,
    };
  return { r: 0, g: 0, b: 0, a: 1 };
}

function mapLinear(v: number, inMin: number, inMax: number, outMin: number, outMax: number) {
  if (inMax === inMin) return outMin;
  return outMin + ((v - inMin) / (inMax - inMin)) * (outMax - outMin);
}

function latLngToVec(lat: number, lng: number, r: number): Vector3 {
  const φ = lat * (Math.PI / 180);
  const λ = lng * (Math.PI / 180);
  return new Vector3(
    r * Math.cos(φ) * Math.sin(λ),
    r * Math.sin(φ),
    r * Math.cos(φ) * Math.cos(λ),
  );
}

function simplifyRing(ring: number[][], detail: number): number[][] {
  if (ring.length < 2 || detail >= 10) return ring;
  const step = Math.max(1, Math.floor(mapLinear(Math.max(1, Math.min(10, detail)), 1, 10, 10, 1)));
  const out: number[][] = [ring[0]];
  for (let i = step; i < ring.length - 1; i += step) out.push(ring[i]);
  const last = ring[ring.length - 1];
  const first = ring[0];
  if (Math.abs(last[0] - first[0]) > 1e-4 || Math.abs(last[1] - first[1]) > 1e-4)
    out.push(last);
  return out.length >= 2 ? out : ring;
}

// ── Types ────────────────────────────────────────────────────────────────────

export interface GlobeMarker {
  lat: number;
  lng: number;
}

export interface GlobeProps {
  speed?: number;
  smoothing?: number;
  dotColor?: string;
  dotSize?: number;
  dotDensity?: number;
  scale?: number;
  stopOnHover?: boolean;
  markers?: GlobeMarker[];
  markerColor?: string;
  markerSize?: number;
  direction?: "left" | "right";
  initialLat?: number;
  initialLng?: number;
  oceanColor?: string;
  outlineColor?: string;
  outlineWidth?: number;
  graticuleColor?: string;
  showGrid?: boolean;
  dragSpeed?: number;
  detail?: number;
  style?: CSSProperties;
  className?: string;
}

// ── Component ────────────────────────────────────────────────────────────────

export function Globe({
  speed = 1.5,
  smoothing = 7,
  dotColor = "#c0c0c8",
  dotSize = 4,
  dotDensity = 7,
  scale = 7,
  stopOnHover = true,
  markers = [],
  markerColor = "#34d399",
  markerSize = 35,
  direction = "left",
  initialLat = 20,
  initialLng = 10,
  oceanColor = "#0a0a0f",
  outlineColor = "#3a3a4a",
  outlineWidth = 1,
  graticuleColor = "#1e1e2a",
  showGrid = true,
  dragSpeed = 5,
  detail = 5,
  style,
  className,
}: GlobeProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const w = container.clientWidth || 600;
    const h = container.clientHeight || 500;

    // ── Scene setup ──────────────────────────────────────────────────────────
    const scene = new Scene();
    const camera = new PerspectiveCamera(50, w / h, 0.1, 1000);
    const scaleM = mapLinear(Math.max(1, Math.min(20, scale)), 1, 20, 0.2, 2);
    const globeR = scaleM;
    camera.position.set(0, 0, 2.5 / scaleM);
    camera.lookAt(0, 0, 0);

    const renderer = new WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const canvas = renderer.domElement;
    Object.assign(canvas.style, {
      position: "absolute",
      inset: "0",
      width: "100%",
      height: "100%",
      display: "block",
      opacity: "0",
    });
    container.appendChild(canvas);

    // ── Parsed colours ───────────────────────────────────────────────────────
    const oceanRgba = parseColorToRgba(oceanColor);
    const outlineRgba = parseColorToRgba(outlineColor);
    const dotRgba = parseColorToRgba(dotColor);
    const graticuleRgba = parseColorToRgba(graticuleColor);
    const markerRgba = parseColorToRgba(markerColor);

    // ── Globe group ──────────────────────────────────────────────────────────
    const globeGroup = new Group();
    const initialLngRad = (initialLng * Math.PI) / 180;
    const initialLatRad = (initialLat * Math.PI) / 180;
    globeGroup.rotation.y = initialLngRad;
    globeGroup.rotation.x = initialLatRad;
    scene.add(globeGroup);

    // Ocean sphere
    const oceanMesh = new Mesh(
      new SphereGeometry(globeR, 64, 64),
      new MeshBasicMaterial({
        color: new Color(oceanColor),
        transparent: oceanRgba.a < 1,
        opacity: oceanRgba.a,
      }),
    );
    globeGroup.add(oceanMesh);

    // ── Graticule grid ───────────────────────────────────────────────────────
    if (showGrid && graticuleRgba.a > 0) {
      const gratMat = new MeshBasicMaterial({
        color: new Color(graticuleColor),
        transparent: true,
        opacity: graticuleRgba.a,
      });
      const tubeR = 0.003;
      const addLine = (pts: Vector3[]) => {
        if (pts.length < 2) return;
        const curve = new CatmullRomCurve3(pts);
        globeGroup.add(new Mesh(new TubeGeometry(curve, pts.length * 2, tubeR, 6, false), gratMat));
      };
      for (let lat = -75; lat <= 75; lat += 15) {
        const pts: Vector3[] = [];
        for (let i = 0; i <= 64; i++) pts.push(latLngToVec(lat, (i / 64) * 360 - 180, globeR));
        addLine(pts);
      }
      for (let lng = -180; lng < 180; lng += 15) {
        const pts: Vector3[] = [];
        for (let i = 0; i <= 64; i++) pts.push(latLngToVec((i / 64) * 180 - 90, lng, globeR));
        addLine(pts);
      }
    }

    // ── Continent outlines + dot bitmap ─────────────────────────────────────
    const dotSizeM = mapLinear(Math.max(1, Math.min(10, dotSize)), 1, 10, 0.1, 0.5);
    const dotSpacing = mapLinear(Math.max(1, Math.min(10, dotDensity)), 1, 10, 24, 8);
    let dotMesh: InstancedMesh | null = null;
    let markerMeshes: Mesh[] = [];

    const buildMarkers = () => {
      markerMeshes.forEach((m) => globeGroup.remove(m));
      markerMeshes = [];
      if (!markers.length) return;
      const mSize = mapLinear(Math.max(0, Math.min(100, markerSize)), 0, 100, 0.1, 2.5) * 0.01;
      const mat = new MeshBasicMaterial({ color: new Color(markerColor) });
      markers.forEach(({ lat, lng }) => {
        const m = new Mesh(new SphereGeometry(mSize, 12, 12), mat.clone());
        m.position.copy(latLngToVec(lat, lng, globeR));
        globeGroup.add(m);
        markerMeshes.push(m);
      });
      void markerRgba;
    };

    const load = async () => {
      try {
        const res = await fetch(
          "https://raw.githubusercontent.com/martynafford/natural-earth-geojson/refs/heads/master/50m/physical/ne_50m_land.json",
        );
        if (!res.ok) throw new Error("fetch failed");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const geo = await res.json() as { features: any[] };

        // Continent outlines
        if (outlineRgba.a > 0) {
          const outMat = new MeshBasicMaterial({
            color: new Color(outlineColor),
            transparent: outlineRgba.a < 1,
            opacity: outlineRgba.a,
          });
          const tubeR = (outlineWidth / 10) * 0.01;
          const processRing = (ring: number[][]) => {
            const simplified = simplifyRing(ring, detail);
            const pts = simplified.map(([lng, lat]) => latLngToVec(lat, lng, globeR));
            if (pts.length < 2) return;
            if (pts[0].distanceTo(pts[pts.length - 1]) > 0.001) pts.push(pts[0].clone());
            const curve = new CatmullRomCurve3(pts);
            globeGroup.add(
              new Mesh(new TubeGeometry(curve, pts.length * 2, tubeR, 6, false), outMat),
            );
          };
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          geo.features.forEach((f: any) => {
            const g = f.geometry;
            if (!g?.coordinates) return;
            if (g.type === "Polygon") processRing(g.coordinates[0]);
            else if (g.type === "MultiPolygon")
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              g.coordinates.forEach((p: any) => processRing(p[0]));
          });
        }

        // Land bitmap for dot placement
        const bW = 2048, bH = 1024;
        const offCanvas = document.createElement("canvas");
        offCanvas.width = bW;
        offCanvas.height = bH;
        const ctx = offCanvas.getContext("2d", { willReadFrequently: true })!;
        const proj = geoEquirectangular().fitSize([bW, bH], { type: "Sphere" } as never);
        const path = geoPath().projection(proj).context(ctx);
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, bW, bH);
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        geo.features.forEach((f) => path(f));
        ctx.fill();
        const pixels = ctx.getImageData(0, 0, bW, bH).data;
        const onLand = (lng: number, lat: number) => {
          const x = Math.round(((lng + 180) / 360) * bW) % bW;
          const y = Math.max(0, Math.min(bH - 1, Math.round(((90 - lat) / 180) * bH)));
          return pixels[(y * bW + x) * 4] > 128;
        };

        // Dot coordinates
        const coords: number[][] = [];
        const step = dotSpacing * 0.08;
        for (let lat = -90; lat <= 90; lat += step) {
          const cosLat = Math.cos((Math.abs(lat) * Math.PI) / 180);
          const lngStep = cosLat > 0.01 ? step / Math.max(0.3, cosLat) : 360;
          for (let lng = -180; lng < 180; lng += lngStep) {
            if (onLand(lng, lat)) coords.push([lng, lat]);
          }
        }

        if (coords.length) {
          const dotGeo = new SphereGeometry(0.01 * dotSizeM, 4, 4);
          const dotMat = new MeshBasicMaterial({
            color: new Color(dotColor),
            transparent: dotRgba.a < 1,
            opacity: dotRgba.a,
          });
          dotMesh = new InstancedMesh(dotGeo, dotMat, coords.length);
          const mat4 = new Matrix4();
          coords.forEach(([lng, lat], i) => {
            const v = latLngToVec(lat, lng, globeR);
            mat4.setPosition(v);
            dotMesh!.setMatrixAt(i, mat4);
          });
          dotMesh.instanceMatrix.needsUpdate = true;
          globeGroup.add(dotMesh);
        }

        buildMarkers();
        renderer.render(scene, camera);
        canvas.style.opacity = "1";
      } catch {
        // silently show ocean sphere if fetch fails
        canvas.style.opacity = "1";
      }
    };

    load();

    // ── Rotation & drag ──────────────────────────────────────────────────────
    const rotSpeed =
      direction === "left"
        ? -mapLinear(Math.max(0, Math.min(10, speed)), 0, 10, 0, 0.9)
        : mapLinear(Math.max(0, Math.min(10, speed)), 0, 10, 0, 0.9);

    const smoothN = Math.max(0, Math.min(1, smoothing / 10));
    const lerp = smoothN === 0 ? 1 : mapLinear(smoothN, 0, 1, 0.4, 0.03);
    const decay = mapLinear(smoothN, 0, 1, 0.7, 0.96);

    const rot = { x: initialLngRad, y: initialLatRad };
    const target = { x: initialLngRad, y: initialLatRad };
    const vel = { x: 0, y: 0 };
    let dragging = false;
    let hovering = false;
    let lastX = 0, lastY = 0;
    let rafId: number | null = null;

    const startAnim = () => {
      if (rafId !== null) return;
      const loop = () => {
        const th = 0.001;
        if (!dragging && rotSpeed !== 0 && (!stopOnHover || !hovering)) {
          target.x += rotSpeed * 0.01;
        }
        if (!dragging && smoothN > 0) {
          if (Math.abs(vel.x) > th || Math.abs(vel.y) > th) {
            target.x += vel.x;
            target.y = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, target.y + vel.y));
            vel.x *= decay;
            vel.y *= decay;
          } else {
            vel.x = vel.y = 0;
          }
        }
        const dx = target.x - rot.x;
        const dy = target.y - rot.y;
        if (Math.abs(dx) > th || Math.abs(dy) > th || rotSpeed !== 0 || dragging) {
          rot.x += dx * lerp;
          rot.y += dy * lerp;
          rot.y = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, rot.y));
          globeGroup.rotation.y = rot.x;
          globeGroup.rotation.x = rot.y;
          renderer.render(scene, camera);
        }
        const keep =
          dragging ||
          rotSpeed !== 0 ||
          Math.abs(vel.x) > th ||
          Math.abs(vel.y) > th ||
          Math.abs(dx) > th ||
          Math.abs(dy) > th;
        rafId = keep ? requestAnimationFrame(loop) : null;
      };
      rafId = requestAnimationFrame(loop);
    };

    if (rotSpeed !== 0) startAnim();

    const onMouseDown = (e: MouseEvent) => {
      dragging = true;
      vel.x = vel.y = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      startAnim();
      const sens = mapLinear(Math.max(0, Math.min(10, dragSpeed)), 0, 10, 0.001, 0.02);
      const onMove = (me: MouseEvent) => {
        const dx = me.clientX - lastX;
        const dy = me.clientY - lastY;
        target.x += dx * sens;
        target.y = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, target.y + dy * sens));
        vel.x = dx * sens * 0.3;
        vel.y = dy * sens * 0.3;
        lastX = me.clientX;
        lastY = me.clientY;
      };
      const onUp = () => {
        dragging = false;
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
      };
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    };
    canvas.addEventListener("mousedown", onMouseDown);

    if (stopOnHover) {
      const ray = new Raycaster();
      const mouse = new Vector2();
      const onMove = (e: MouseEvent) => {
        const r = canvas.getBoundingClientRect();
        mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
        ray.setFromCamera(mouse, camera);
        hovering = ray.intersectObject(oceanMesh).length > 0;
      };
      canvas.addEventListener("mousemove", onMove);
    }

    const ro = new ResizeObserver(() => {
      const nw = container.clientWidth || 600;
      const nh = container.clientHeight || 500;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      camera.position.set(0, 0, 2.5 / scaleM);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    });
    ro.observe(container);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      canvas.removeEventListener("mousedown", onMouseDown);
      ro.disconnect();
      renderer.dispose();
      if (container.contains(canvas)) container.removeChild(canvas);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ position: "relative", width: "100%", height: "100%", ...style }}
    />
  );
}
