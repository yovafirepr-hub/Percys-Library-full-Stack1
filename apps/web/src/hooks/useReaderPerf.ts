import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const PERF_STORAGE_KEY = "pl_reader_perf_last";

export function useReaderPerf(enabled: boolean) {
  const [fps, setFps] = useState(0);
  const [pageLoadMs, setPageLoadMs] = useState<number | null>(null);
  const [avgPageLoadMs, setAvgPageLoadMs] = useState<number | null>(null);
  const navStartedAtRef = useRef<number | null>(null);
  const samplesRef = useRef<number[]>([]);

  useEffect(() => {
    if (!enabled) return;
    try {
      const raw = localStorage.getItem(PERF_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { avgPageLoadMs?: number; lastPageLoadMs?: number };
      if (typeof parsed.avgPageLoadMs === "number") setAvgPageLoadMs(parsed.avgPageLoadMs);
      if (typeof parsed.lastPageLoadMs === "number") setPageLoadMs(parsed.lastPageLoadMs);
    } catch {
      // ignore corrupt storage
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    let last = performance.now();
    let frames = 0;
    let acc = 0;
    const loop = (t: number) => {
      const dt = t - last;
      last = t;
      frames += 1;
      acc += dt;
      if (acc >= 1000) {
        setFps(Math.round((frames * 1000) / acc));
        frames = 0;
        acc = 0;
      }
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [enabled]);

  const markNavIntent = useCallback(() => {
    if (!enabled) return;
    navStartedAtRef.current = performance.now();
  }, [enabled]);

  const markPagePainted = useCallback(() => {
    if (!enabled) return;
    const t0 = navStartedAtRef.current;
    if (t0 === null) return;
    const dt = Math.max(0, performance.now() - t0);
    setPageLoadMs(dt);
    const samples = samplesRef.current;
    samples.push(dt);
    if (samples.length > 40) samples.shift();
    const avg = samples.reduce((acc, n) => acc + n, 0) / Math.max(1, samples.length);
    setAvgPageLoadMs(avg);
    try {
      localStorage.setItem(
        PERF_STORAGE_KEY,
        JSON.stringify({
          avgPageLoadMs: avg,
          lastPageLoadMs: dt,
          at: Date.now(),
        }),
      );
    } catch {
      // ignore storage write failures
    }
    navStartedAtRef.current = null;
  }, [enabled]);

  const badge = useMemo(() => {
    if (!enabled) return null;
    return { fps, pageLoadMs, avgPageLoadMs };
  }, [enabled, fps, pageLoadMs, avgPageLoadMs]);

  return { markNavIntent, markPagePainted, badge };
}
