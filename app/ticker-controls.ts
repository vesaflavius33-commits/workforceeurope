"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";

type TickerDrag = {
  pointerId: number;
  startX: number;
  startTime: number;
  duration: number;
  distance: number;
  direction: number;
  animation: Animation | null;
  ticker: HTMLElement;
  startScrollLeft: number;
};

export function useTickerControls(fallbackSlideCount: number) {
  const tickerDrag = useRef<TickerDrag | null>(null);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const track = event.currentTarget.querySelector<HTMLDivElement>(".ticker-track");
    const ticker = event.currentTarget.querySelector<HTMLElement>(".hero-ticker") ?? event.currentTarget;
    const animation = track?.getAnimations()[0];
    if (!track) return;

    const duration = animation ? Number.parseFloat(getComputedStyle(track).animationDuration) * 1000 : 0;
    if (animation && (!Number.isFinite(duration) || duration <= 0)) return;

    event.preventDefault();
    animation?.pause();
    tickerDrag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startTime: Number(animation?.currentTime ?? 0),
      duration,
      distance: track.getBoundingClientRect().width / 2,
      direction: track.dataset.dragDirection === "right" ? 1 : -1,
      animation: animation ?? null,
      ticker,
      startScrollLeft: ticker.scrollLeft,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.classList.add("is-dragging");
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = tickerDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const delta = event.clientX - drag.startX;
    if (drag.animation) {
      const elapsed = drag.startTime + (delta / drag.distance) * drag.duration * drag.direction;
      drag.animation.currentTime = ((elapsed % drag.duration) + drag.duration) % drag.duration;
    } else {
      drag.ticker.scrollLeft = drag.startScrollLeft - delta * drag.direction;
    }
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    const drag = tickerDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    tickerDrag.current = null;
    event.currentTarget.classList.remove("is-dragging");
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    drag.animation?.play();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const track = event.currentTarget.querySelector<HTMLDivElement>(".ticker-track");
    const ticker = event.currentTarget.querySelector<HTMLElement>(".hero-ticker, .sector-ticker") ?? event.currentTarget;
    const animation = track?.getAnimations()[0];
    if (!track || !ticker) return;

    event.preventDefault();
    if (!animation) {
      ticker.scrollBy({ left: event.key === "ArrowRight" ? ticker.clientWidth : -ticker.clientWidth, behavior: "smooth" });
      return;
    }

    const duration = Number.parseFloat(getComputedStyle(track).animationDuration) * 1000;
    const step = duration / Number(track.dataset.slideCount || fallbackSlideCount);
    const currentTime = Number(animation.currentTime ?? 0);
    const direction = event.key === "ArrowRight" ? 1 : -1;
    animation.currentTime = ((currentTime + direction * step) % duration + duration) % duration;
  }

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: onPointerEnd,
    onPointerCancel: onPointerEnd,
    onKeyDown,
  };
}
