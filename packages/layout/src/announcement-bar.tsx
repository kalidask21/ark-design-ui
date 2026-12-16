import * as React from "react";
import { Primitive, type PrimitivePropsWithRef, useMediaQuery, composeEventHandlers } from "@kalidask/ark-headless";

/**
 * useRotator — index that advances on a timer, pauses on hover/focus, and stops
 * for reduced-motion users. Powers announcement bars and hero rotators.
 */
export function useRotator({ count, interval = 5000, autoPlay = true }: { count: number; interval?: number; autoPlay?: boolean }) {
  const [index, setIndex] = React.useState(0);
  const [hoverPaused, setHoverPaused] = React.useState(false);
  const [userPaused, setUserPaused] = React.useState(false);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const playing = autoPlay && !reduced && !hoverPaused && !userPaused && count > 1;

  React.useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % count), interval);
    return () => window.clearTimeout(t);
  }, [playing, index, interval, count]);

  return {
    index,
    count,
    playing,
    userPaused,
    next: () => setIndex((i) => (i + 1) % count),
    prev: () => setIndex((i) => (i - 1 + count) % count),
    goTo: (i: number) => setIndex(((i % count) + count) % count),
    setHoverPaused,
    toggleUserPaused: () => setUserPaused((p) => !p),
  };
}

type Rotator = ReturnType<typeof useRotator>;
const Ctx = React.createContext<(Rotator & { manual: boolean; setManual: (v: boolean) => void }) | null>(null);
const useBar = (part: string) => {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error(`<AnnouncementBar.${part}> must be inside <AnnouncementBar.Root>`);
  return ctx;
};

export interface AnnouncementBarRootProps extends PrimitivePropsWithRef<"div"> {
  /** How many items. */
  count: number;
  interval?: number;
  autoPlay?: boolean;
}

/** Rotating promo messages ("Free shipping over $75", "Members get early access"). */
export const AnnouncementBarRoot = React.forwardRef<HTMLDivElement, AnnouncementBarRootProps>(function AnnouncementBarRoot({ count, interval, autoPlay, ...props }, ref) {
  const rotator = useRotator({ count, interval, autoPlay });
  const [manual, setManual] = React.useState(false);
  return (
    <Ctx.Provider value={{ ...rotator, manual, setManual }}>
      <Primitive.div
        role="region"
        aria-roledescription="carousel"
        aria-label="Announcements"
        data-part="announcement-bar"
        data-playing={rotator.playing ? "" : undefined}
        {...props}
        ref={ref}
        onPointerEnter={composeEventHandlers(props.onPointerEnter, () => rotator.setHoverPaused(true))}
        onPointerLeave={composeEventHandlers(props.onPointerLeave, () => rotator.setHoverPaused(false))}
        onFocus={composeEventHandlers(props.onFocus, () => rotator.setHoverPaused(true))}
        onBlur={composeEventHandlers(props.onBlur, (e: React.FocusEvent<HTMLDivElement>) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) rotator.setHoverPaused(false);
        })}
      />
    </Ctx.Provider>
  );
});

export const AnnouncementBarItem = React.forwardRef<HTMLDivElement, PrimitivePropsWithRef<"div"> & { index: number }>(function AnnouncementBarItem({ index, ...props }, ref) {
  const bar = useBar("Item");
  const active = bar.index === index;
  // `inert` keeps links in hidden slides out of the tab order (set directly: React 18 and 19 treat the prop differently).
  const node = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    node.current?.toggleAttribute("inert", !active);
  }, [active]);
  return (
    <Primitive.div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${bar.count}`}
      aria-hidden={!active}
      // Announce only changes the user asked for, never the auto-rotation.
      aria-live={bar.manual ? "polite" : "off"}
      data-part="item"
      data-state={active ? "active" : "inactive"}
      data-index={index}
      {...props}
      ref={(el: HTMLDivElement | null) => {
        node.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
    />
  );
});

function navButton(dir: "prev" | "next") {
  return React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button">>(function AnnouncementBarNav(props, ref) {
    const bar = useBar(dir === "prev" ? "Prev" : "Next");
    return (
      <Primitive.button
        type="button"
        aria-label={dir === "prev" ? "Previous announcement" : "Next announcement"}
        data-part={dir}
        {...props}
        ref={ref}
        onClick={composeEventHandlers(props.onClick, () => {
          bar.setManual(true);
          if (dir === "prev") bar.prev();
          else bar.next();
        })}
      />
    );
  });
}
export const AnnouncementBarPrev = navButton("prev");
export const AnnouncementBarNext = navButton("next");

export const AnnouncementBarPause = React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button">>(function AnnouncementBarPause(props, ref) {
  const bar = useBar("Pause");
  return (
    <Primitive.button
      type="button"
      aria-pressed={bar.userPaused}
      aria-label={bar.userPaused ? "Play announcements" : "Pause announcements"}
      data-part="pause"
      data-state={bar.userPaused ? "paused" : "playing"}
      {...props}
      ref={ref}
      onClick={composeEventHandlers(props.onClick, bar.toggleUserPaused)}
    />
  );
});

export const AnnouncementBar = {
  Root: AnnouncementBarRoot,
  Item: AnnouncementBarItem,
  Prev: AnnouncementBarPrev,
  Next: AnnouncementBarNext,
  Pause: AnnouncementBarPause,
};
