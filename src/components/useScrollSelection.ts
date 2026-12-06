import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Each list owns a single trigger, including when its rows change after filtering.
export function useScrollSelection(count: number) {
  const list = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  useEffect(() => {
    const node = list.current;
    if (!node || !count) return;
    const trigger = ScrollTrigger.create({
      trigger: node,
      start: "top center",
      end: "bottom center",
      onUpdate: () => {
        if (
          innerWidth < 760 ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        let nearest = 0,
          distance = Infinity;
        Array.from(node.children).forEach((row, i) => {
          const r = row.getBoundingClientRect();
          const d = Math.abs(r.top + r.height / 2 - innerHeight / 2);
          if (d < distance) {
            nearest = i;
            distance = d;
          }
        });
        setSelected(nearest);
      },
    });
    return () => trigger.kill();
  }, [count]);
  return {
    list,
    active: Math.min(preview ?? selected, count - 1),
    select: setSelected,
    preview: (i: number) => ({
      onPointerEnter: (event: React.PointerEvent) => {
        if (event.pointerType === "mouse") setPreview(i);
      },
      onPointerLeave: () => setPreview(null),
      onFocus: () => setSelected(i),
    }),
  };
}
