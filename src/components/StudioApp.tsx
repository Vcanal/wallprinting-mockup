"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ART_STYLES,
  BUSINESS_TYPES,
  DEFAULT_WALL_BOX,
  PALETTES,
  SAMPLE_WALLS,
  getBusiness,
  getPalette,
  getStyle,
} from "@/lib/catalog";
import {
  canvasToJpeg,
  compositeMockup,
  downloadCanvas,
  fileToImage,
  imageToCanvas,
  loadImage,
  sampleWallTone,
} from "@/lib/art/composite";
import { hashSeed } from "@/lib/art/rng";
import { paintMural } from "@/lib/art/styles";
import type {
  BlendMode,
  BusinessTypeId,
  PaletteId,
  StyleId,
  StudioFonts,
  WallBox,
} from "@/lib/types";
import { BeforeAfter } from "./BeforeAfter";
import { QuoteForm } from "./QuoteForm";

type Variation = {
  id: string;
  mural: HTMLCanvasElement | null;
  preview: HTMLCanvasElement;
  afterSrc: string;
};

function readFonts(): StudioFonts {
  const styles = getComputedStyle(document.body);
  return {
    display: styles.getPropertyValue("--font-display").trim() || "Georgia, serif",
    sans: styles.getPropertyValue("--font-sans").trim() || "sans-serif",
    poster: styles.getPropertyValue("--font-poster").trim() || "Impact, sans-serif",
    marker: styles.getPropertyValue("--font-marker").trim() || "cursive",
    elegant: styles.getPropertyValue("--font-elegant").trim() || "Georgia, serif",
  };
}

export function StudioApp() {
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const logoRef = useRef<HTMLInputElement>(null);
  const placeRef = useRef<HTMLDivElement>(null);

  const coffeeDefaults = getBusiness("coffee");
  const [liveAi, setLiveAi] = useState(false);
  const [wallCanvas, setWallCanvas] = useState<HTMLCanvasElement | null>(null);
  const [wallSrc, setWallSrc] = useState("");
  const [sampleId, setSampleId] = useState<string | null>("brick-coffee");
  const [businessType, setBusinessType] = useState<BusinessTypeId>("coffee");
  const [businessName, setBusinessName] = useState(coffeeDefaults.defaultName);
  const [tagline, setTagline] = useState(coffeeDefaults.defaultTagline);
  const [paletteId, setPaletteId] = useState<PaletteId>(coffeeDefaults.defaultPalette);
  const nameEditedRef = useRef(false);
  const taglineEditedRef = useRef(false);
  const [instantPreview, setInstantPreview] = useState(true);
  const [customAccent, setCustomAccent] = useState("#c46a45");
  const [customSecondary, setCustomSecondary] = useState("#3d6b7a");
  const [customInk, setCustomInk] = useState("#1c2430");
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [styleId, setStyleId] = useState<StyleId>("line-art");
  const [box, setBox] = useState<WallBox>(DEFAULT_WALL_BOX);
  const [scale, setScale] = useState(0.98);
  const [opacity, setOpacity] = useState(0.98);
  const [blend, setBlend] = useState<BlendMode>("auto");
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [variations, setVariations] = useState<Variation[]>([]);
  const [selected, setSelected] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fontsReady, setFontsReady] = useState(false);

  const palette = useMemo(
    () =>
      getPalette(paletteId, {
        accent: customAccent,
        secondary: customSecondary,
        ink: customInk,
      }),
    [paletteId, customAccent, customSecondary, customInk],
  );

  useEffect(() => {
    fetch("/api/mode")
      .then((res) => res.json())
      .then((data: { liveAi?: boolean }) => setLiveAi(Boolean(data.liveAi)))
      .catch(() => setLiveAi(false));
    document.fonts.ready.then(() => setFontsReady(true));
    void chooseSample("brick-coffee");
    // Load the default coffee-shop wall once on first paint.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!instantPreview || !wallCanvas || !fontsReady) return;
    const handle = window.setTimeout(() => {
      const seed = hashSeed(styleId, businessType, businessName, tagline, paletteId, 1);
      const mural = paintMural({
        styleId,
        businessType,
        businessName,
        tagline,
        palette,
        variation: 0,
        seed,
        width: 1400,
        height: 900,
        fonts: readFonts(),
        logo,
        wallTone: sampleWallTone(wallCanvas, box),
      });
      const preview = compositeMockup(wallCanvas, mural, {
        box,
        scale,
        opacity,
        blend,
        offsetX,
        offsetY,
        styleId,
      });
      setVariations([
        {
          id: `live-${seed}-${styleId}`,
          mural,
          preview,
          afterSrc: canvasToJpeg(preview, 0.9),
        },
      ]);
      setSelected(0);
    }, 50);
    return () => window.clearTimeout(handle);
  }, [
    instantPreview,
    wallCanvas,
    fontsReady,
    styleId,
    businessType,
    businessName,
    tagline,
    palette,
    paletteId,
    logo,
    box,
    scale,
    opacity,
    blend,
    offsetX,
    offsetY,
  ]);

  useEffect(() => {
    if (instantPreview || !wallCanvas || variations.length === 0) return;
    const next = variations.map((variation) => {
      if (!variation.mural) return variation;
      const preview = compositeMockup(wallCanvas, variation.mural, {
        box,
        scale,
        opacity,
        blend,
        offsetX,
        offsetY,
        styleId,
      });
      return { ...variation, preview, afterSrc: canvasToJpeg(preview, 0.9) };
    });
    setVariations(next);
    // Re-blend generated mockups when placement controls change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box, scale, opacity, blend, offsetX, offsetY, wallCanvas, instantPreview]);

  async function setWallFromImage(image: HTMLImageElement, nextBox: WallBox, nextSample: string | null) {
    const canvas = imageToCanvas(image, 1600);
    setWallCanvas(canvas);
    setWallSrc(canvasToJpeg(canvas, 0.9));
    setBox(nextBox);
    setSampleId(nextSample);
    setVariations([]);
    setSelected(0);
    setError("");
    setInstantPreview(true);
  }

  function applyBusinessDefaults(nextType: BusinessTypeId) {
    const defaults = getBusiness(nextType);
    setBusinessType(nextType);
    if (!nameEditedRef.current) setBusinessName(defaults.defaultName);
    if (!taglineEditedRef.current) setTagline(defaults.defaultTagline);
    setInstantPreview(true);
  }

  async function chooseSample(id: string) {
    const sample = SAMPLE_WALLS.find((item) => item.id === id);
    if (!sample) return;
    const image = await loadImage(sample.src);
    applyBusinessDefaults(sample.businessType);
    setPaletteId(sample.defaultPalette);
    await setWallFromImage(image, sample.box, sample.id);
  }

  async function onWallFile(file: File | undefined) {
    if (!file) return;
    const image = await fileToImage(file);
    await setWallFromImage(image, DEFAULT_WALL_BOX, null);
  }

  async function onLogoFile(file: File | undefined) {
    if (!file) return;
    setLogo(await fileToImage(file));
    setInstantPreview(true);
  }

  function currentMural(variation: number, seed: number) {
    return paintMural({
      styleId,
      businessType,
      businessName,
      tagline,
      palette,
      variation,
      seed,
      width: 1400,
      height: 900,
      fonts: readFonts(),
      logo,
      wallTone: wallCanvas ? sampleWallTone(wallCanvas, box) : "light",
    });
  }

  async function generatePreview() {
    if (!wallCanvas) {
      setError("Upload a wall photo or tap a sample wall first.");
      return;
    }
    await document.fonts.ready;
    const seedBase = hashSeed(styleId, businessType, businessName, tagline, paletteId, Date.now());
    const next: Variation[] = [0, 1, 2].map((variation) => {
      const mural = currentMural(variation, seedBase + variation * 17);
      const preview = compositeMockup(wallCanvas, mural, {
        box,
        scale,
        opacity,
        blend,
        offsetX,
        offsetY,
        styleId,
      });
      return {
        id: `${seedBase}-${variation}`,
        mural,
        preview,
        afterSrc: canvasToJpeg(preview, 0.9),
      };
    });
    setVariations(next);
    setSelected(0);
    setInstantPreview(false);
  }

  async function generateLive() {
    if (!wallCanvas) {
      setError("Upload a wall photo or tap a sample wall first.");
      return;
    }
    const blob = await new Promise<Blob | null>((resolve) => wallCanvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!blob) throw new Error("Could not prepare the wall photo.");
    const form = new FormData();
    form.append("wall", blob, "wall.jpg");
    form.append("styleId", styleId);
    form.append("businessType", businessType);
    form.append("businessName", businessName.trim() || getBusiness(businessType).defaultName);
    form.append("tagline", tagline.trim() || getBusiness(businessType).defaultTagline);
    form.append("paletteId", paletteId);
    form.append("customAccent", customAccent);
    form.append("customSecondary", customSecondary);
    form.append("customInk", customInk);
    form.append("variation", String(variations.length % 3));
    if (logo) {
      const logoBlob = await new Promise<Blob | null>((resolve) => {
        const canvas = imageToCanvas(logo, 1024);
        canvas.toBlob(resolve, "image/png");
      });
      if (logoBlob) form.append("logo", logoBlob, "logo.png");
    }
    const response = await fetch("/api/generate", { method: "POST", body: form });
    const data = (await response.json()) as { image?: string; error?: string };
    if (!response.ok || !data.image) {
      throw new Error(data.error || "Live AI generation failed.");
    }
    const image = await loadImage(data.image);
    const preview = imageToCanvas(image, 1600);
    const variation: Variation = {
      id: crypto.randomUUID(),
      mural: null,
      preview,
      afterSrc: data.image,
    };
    setVariations((current) => [variation, ...current].slice(0, 3));
    setSelected(0);
    setInstantPreview(false);
  }

  async function onGenerate() {
    setBusy(true);
    setError("");
    try {
      if (liveAi) await generateLive();
      else await generatePreview();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate a mockup.");
    } finally {
      setBusy(false);
    }
  }

  function startPlaceDrag(event: React.PointerEvent<HTMLElement>, mode: "move" | "resize") {
    event.preventDefault();
    event.stopPropagation();
    const frame = placeRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const startX = event.clientX;
    const startY = event.clientY;
    const startBox = { ...box };

    function onMove(moveEvent: PointerEvent) {
      const dx = (moveEvent.clientX - startX) / rect.width;
      const dy = (moveEvent.clientY - startY) / rect.height;
      if (mode === "move") {
        setBox({
          ...startBox,
          x: Math.min(0.92 - startBox.w, Math.max(0.02, startBox.x + dx)),
          y: Math.min(0.92 - startBox.h, Math.max(0.02, startBox.y + dy)),
        });
      } else {
        setBox({
          ...startBox,
          w: Math.min(0.96 - startBox.x, Math.max(0.18, startBox.w + dx)),
          h: Math.min(0.96 - startBox.y, Math.max(0.18, startBox.h + dy)),
        });
      }
    }

    function onUp() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  const active = variations[selected];
  const style = getStyle(styleId);
  const generateLabel = busy ? "Painting…" : liveAi ? "Generate AI Mockups" : "Generate 3 mockups";

  return (
    <div className="studio-shell">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--gold)]">South Boston wall printing</p>
          <h1 className="font-[family-name:var(--font-display)] text-[1.85rem] leading-tight sm:text-4xl">
            Wall Printer Digital Mockup Studio
          </h1>
        </div>
        <div className="flex flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
          <span className="rounded-full border border-[var(--line)] px-3 py-1 text-xs text-[var(--gold)]">
            {liveAi ? "Live AI Mode" : "Interactive Preview Mode"}
          </span>
          <Link href="/leads" className="text-sm text-[var(--muted)] underline-offset-4 hover:underline">
            Owner leads
          </Link>
        </div>
      </header>

      <section className="panel mb-5 p-5">
        <p className="max-w-2xl text-[var(--muted)]">
          Snap a blank wall, pick a business type and mural style, then preview the artwork in seconds.
          Built for sales visits and postcard QR codes.
        </p>
      </section>

      <div className="studio-grid grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <div className="grid min-w-0 gap-5">
          <section className="panel p-5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl">1. Wall photo</h2>
            <div
              className="mt-4 rounded-2xl border border-dashed border-[var(--line)] bg-[#14110f] p-4 text-center"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                void onWallFile(event.dataTransfer.files[0]);
              }}
            >
              <p className="text-[var(--muted)]">Drop a wall photo here, or use your phone camera.</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <button className="primary-btn" type="button" onClick={() => cameraRef.current?.click()}>
                  Take photo
                </button>
                <button className="ghost-btn" type="button" onClick={() => fileRef.current?.click()}>
                  Upload photo
                </button>
              </div>
              <input
                ref={cameraRef}
                className="hidden"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(event) => void onWallFile(event.target.files?.[0])}
              />
              <input
                ref={fileRef}
                className="hidden"
                type="file"
                accept="image/*"
                onChange={(event) => void onWallFile(event.target.files?.[0])}
              />
            </div>
            <div className="mt-4 grid min-w-0 grid-cols-2 gap-2">
              {SAMPLE_WALLS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  className="overflow-hidden rounded-2xl border text-left"
                  style={{ borderColor: sampleId === sample.id ? "var(--gold)" : "var(--line)" }}
                  onClick={() => void chooseSample(sample.id)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={sample.src} alt={sample.name} className="h-24 w-full max-w-full object-cover" />
                  <span className="block px-3 py-2 text-sm">{sample.name}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="panel p-5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl">2. Business</h2>
            <div className="mt-3 flex flex-wrap gap-2 pb-1">
              {BUSINESS_TYPES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="chip"
                  data-active={businessType === item.id}
                  onClick={() => applyBusinessDefaults(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="mt-4 grid gap-3">
              <label className="grid gap-1 text-sm text-[var(--muted)]">
                Business Name
                <input
                  className="field"
                  placeholder="Business name"
                  value={businessName}
                  onChange={(event) => {
                    nameEditedRef.current = true;
                    setBusinessName(event.target.value);
                    setInstantPreview(true);
                  }}
                />
              </label>
              <label className="grid gap-1 text-sm text-[var(--muted)]">
                Wall Quote / Tagline
                <input
                  className="field"
                  placeholder="Quote or tagline for the wall"
                  value={tagline}
                  onChange={(event) => {
                    taglineEditedRef.current = true;
                    setTagline(event.target.value);
                    setInstantPreview(true);
                  }}
                />
              </label>
              <div className="flex min-w-0 flex-wrap gap-2">
                {PALETTES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="chip flex items-center gap-2"
                    data-active={paletteId === item.id}
                    onClick={() => {
                      setPaletteId(item.id);
                      setInstantPreview(true);
                    }}
                  >
                    <span className="flex">
                      {[item.accent, item.secondary, item.ink].map((color, swatchIndex) => (
                        <span
                          key={`${item.id}-${swatchIndex}`}
                          className="h-3 w-3 rounded-full"
                          style={{ background: color }}
                        />
                      ))}
                    </span>
                    {item.name}
                  </button>
                ))}
                <button
                  type="button"
                  className="chip"
                  data-active={paletteId === "custom"}
                  onClick={() => {
                    setPaletteId("custom");
                    setInstantPreview(true);
                  }}
                >
                  Custom brand colors
                </button>
              </div>
              {paletteId === "custom" ? (
                <div className="grid grid-cols-3 gap-2">
                  <label className="text-sm text-[var(--muted)]">
                    Accent
                    <input className="mt-1 h-11 w-full" type="color" value={customAccent} onChange={(e) => { setCustomAccent(e.target.value); setInstantPreview(true); }} />
                  </label>
                  <label className="text-sm text-[var(--muted)]">
                    Secondary
                    <input className="mt-1 h-11 w-full" type="color" value={customSecondary} onChange={(e) => { setCustomSecondary(e.target.value); setInstantPreview(true); }} />
                  </label>
                  <label className="text-sm text-[var(--muted)]">
                    Ink
                    <input className="mt-1 h-11 w-full" type="color" value={customInk} onChange={(e) => { setCustomInk(e.target.value); setInstantPreview(true); }} />
                  </label>
                </div>
              ) : null}
              <button className="ghost-btn" type="button" onClick={() => logoRef.current?.click()}>
                {logo ? "Replace logo" : "Upload optional logo"}
              </button>
              <input
                ref={logoRef}
                className="hidden"
                type="file"
                accept="image/*"
                onChange={(event) => void onLogoFile(event.target.files?.[0])}
              />
            </div>
          </section>

          <section className="panel p-5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl">3. Art style</h2>
            <div className="mt-3 grid gap-2">
              {ART_STYLES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="rounded-2xl border border-[var(--line)] px-4 py-3 text-left"
                  style={{
                    background: styleId === item.id ? "rgba(212,180,131,0.14)" : "transparent",
                    borderColor: styleId === item.id ? "var(--gold)" : "var(--line)",
                  }}
                  onClick={() => {
                    setStyleId(item.id);
                    setInstantPreview(true);
                  }}
                >
                  <strong>{item.name}</strong>
                  <span className="mt-1 block text-sm text-[var(--muted)]">{item.blurb}</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="grid min-w-0 gap-5 lg:sticky lg:top-4 lg:self-start">
          <section className="panel p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="font-[family-name:var(--font-display)] text-2xl">Mockup</h2>
              <button className="primary-btn hidden lg:inline-flex lg:items-center" type="button" onClick={() => void onGenerate()} disabled={busy || !fontsReady}>
                {generateLabel}
              </button>
            </div>
            <p className="mb-3 text-sm text-[var(--muted)]">
              {liveAi
                ? "Click any art style to preview it instantly on this wall. Generate AI Mockups runs Live AI Mode for a photorealistic render."
                : "Click any art style to preview it instantly on this wall."}
            </p>
            {error ? <p className="mb-3 text-sm text-[#e7a090]">{error}</p> : null}
            {!wallSrc ? (
              <div className="grid min-h-64 place-items-center rounded-2xl bg-[#100e0c] text-[var(--muted)]">
                Choose a sample wall or upload a photo to begin.
              </div>
            ) : active ? (
              <BeforeAfter beforeSrc={wallSrc} afterSrc={active.afterSrc} />
            ) : (
              <div ref={placeRef} className="relative overflow-hidden rounded-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={wallSrc} alt="Selected wall" className="block w-full" />
                {!liveAi ? (
                  <div
                    className="place-box"
                    style={{
                      left: `${box.x * 100}%`,
                      top: `${box.y * 100}%`,
                      width: `${box.w * 100}%`,
                      height: `${box.h * 100}%`,
                    }}
                    onPointerDown={(event) => startPlaceDrag(event, "move")}
                  >
                    <span
                      className="place-handle"
                      style={{ right: -8, bottom: -8 }}
                      onPointerDown={(event) => startPlaceDrag(event, "resize")}
                    />
                  </div>
                ) : null}
              </div>
            )}

            {variations.length > 0 ? (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {variations.map((variation, index) => (
                  <button
                    key={variation.id}
                    type="button"
                    className="overflow-hidden rounded-xl border"
                    style={{ borderColor: selected === index ? "var(--gold)" : "var(--line)" }}
                    onClick={() => setSelected(index)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={variation.afterSrc} alt={`Variation ${index + 1}`} className="h-20 w-full object-cover" />
                  </button>
                ))}
              </div>
            ) : null}

            {!liveAi && wallSrc ? (
              <div className="mt-4 grid gap-3">
                <label className="text-sm text-[var(--muted)]">
                  Scale
                  <input className="w-full" type="range" min="0.55" max="1" step="0.01" value={scale} onChange={(e) => setScale(Number(e.target.value))} />
                </label>
                <label className="text-sm text-[var(--muted)]">
                  Opacity
                  <input className="w-full" type="range" min="0.35" max="1" step="0.01" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} />
                </label>
                <label className="text-sm text-[var(--muted)]">
                  Horizontal nudge
                  <input className="w-full" type="range" min="-0.12" max="0.12" step="0.005" value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} />
                </label>
                <label className="text-sm text-[var(--muted)]">
                  Vertical nudge
                  <input className="w-full" type="range" min="-0.12" max="0.12" step="0.005" value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} />
                </label>
                <select className="field" value={blend} onChange={(e) => setBlend(e.target.value as BlendMode)}>
                  <option value="auto">Auto lighting blend</option>
                  <option value="multiply">Multiply</option>
                  <option value="overlay">Overlay</option>
                  <option value="soft-light">Soft light</option>
                  <option value="paint">Paint over texture</option>
                </select>
              </div>
            ) : null}

            {active ? (
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  className="ghost-btn"
                  type="button"
                  onClick={() => downloadCanvas(active.preview, `${styleId}-wall-mockup.png`)}
                >
                  Download mockup PNG
                </button>
                <button
                  className="ghost-btn"
                  type="button"
                  onClick={() => {
                    setInstantPreview(false);
                    setVariations([]);
                  }}
                >
                  Adjust wall placement
                </button>
              </div>
            ) : null}
          </section>

          {active ? (
            <QuoteForm
              businessName={businessName}
              styleName={style.name}
              onSubmit={async (payload) => {
                const response = await fetch("/api/leads", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    ...payload,
                    styleId,
                    styleName: style.name,
                    businessType,
                    tagline,
                    paletteId,
                    mode: liveAi ? "live-ai" : "interactive-preview",
                    thumbnail: canvasToJpeg(active.preview, 0.72),
                  }),
                });
                const data = (await response.json()) as { error?: string };
                if (!response.ok) throw new Error(data.error || "Could not save the lead.");
              }}
            />
          ) : null}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--line)] bg-[#12100e]/95 p-3 backdrop-blur lg:hidden">
        <button className="primary-btn w-full" type="button" onClick={() => void onGenerate()} disabled={busy || !fontsReady}>
          {generateLabel}
        </button>
      </div>
    </div>
  );
}
