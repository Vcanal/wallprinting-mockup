"use client";

import { useRef, useState } from "react";

type Props = {
  beforeSrc: string;
  afterSrc: string;
};

export function BeforeAfter({ beforeSrc, afterSrc }: Props) {
  const [split, setSplit] = useState(58);
  const frame = useRef<HTMLDivElement>(null);

  function updateFromClientX(clientX: number) {
    const rect = frame.current?.getBoundingClientRect();
    if (!rect) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.min(96, Math.max(4, next)));
  }

  return (
    <div
      ref={frame}
      className="compare"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        updateFromClientX(event.clientX);
      }}
      onPointerMove={(event) => {
        if (event.buttons === 0 && event.pointerType !== "touch") return;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          updateFromClientX(event.clientX);
        }
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={beforeSrc} alt="Original wall" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="compare-after-full"
        src={afterSrc}
        alt="Mural mockup"
        style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
      />
      <div className="compare-handle" style={{ left: `${split}%` }}>
        <div className="compare-knob">↔</div>
      </div>
      <div className="absolute left-3 top-3 rounded-full bg-black/55 px-3 py-1 text-xs tracking-wide">
        Before
      </div>
      <div className="absolute right-3 top-3 rounded-full bg-black/55 px-3 py-1 text-xs tracking-wide">
        After
      </div>
    </div>
  );
}
