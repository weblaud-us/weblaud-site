import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import type Lenis from "lenis";

const PIN_QUERY = "(min-width: 64rem) and (min-height: 560px) and (prefers-reduced-motion: no-preference)";

export function useScrollSteps<T extends HTMLElement>(count: number) {
  const trackRef = useRef<T>(null);
  const indexRef = useRef(0);
  const [index, setIndex] = useState(0);
  const [pinned, setPinned] = useState(false);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });

  useEffect(() => {
    const query = window.matchMedia(PIN_QUERY);
    const update = () => setPinned(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const show = useCallback((next: number) => {
    if (next === indexRef.current) return;
    indexRef.current = next;
    setIndex(next);
  }, []);

  const showProgress = useCallback((progress: number) => {
    show(Math.min(count - 1, Math.max(0, Math.floor(progress * count))));
  }, [count, show]);

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (pinned) showProgress(progress);
  });

  useEffect(() => {
    if (pinned) showProgress(scrollYProgress.get());
  }, [pinned, scrollYProgress, showProgress]);

  const goTo = (next: number) => {
    show(next);
    const track = trackRef.current;
    if (!pinned || !track) return;

    // Keep manual selection and scroll in sync by landing halfway through the step.
    const top = track.getBoundingClientRect().top + window.scrollY;
    const travel = track.offsetHeight - window.innerHeight;
    const y = top + ((next + 0.5) / count) * travel;
    const lenis = (window as Window & { lenis?: Lenis | null }).lenis;
    if (lenis) lenis.scrollTo(y, { immediate: true });
    else window.scrollTo({ top: y, behavior: "instant" });
  };

  return { trackRef, index, goTo };
}
