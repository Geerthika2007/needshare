import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export default function ImageGallery({ images = [], title = "Item photo" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [failedUrls, setFailedUrls] = useState({});

  useEffect(() => {
    setActiveIndex(0);
    setLightboxOpen(false);
    setZoomed(false);
    setFailedUrls({});
  }, [images]);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  }, [images.length]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  }, [images.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      else if (e.key === "ArrowLeft" && images.length > 1) handlePrev();
      else if (e.key === "ArrowRight" && images.length > 1) handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, images.length, handlePrev, handleNext]);

  if (!images || images.length === 0) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-3xl border border-slate-200 bg-slate-100 text-sm text-slate-400">
        No photos uploaded
      </div>
    );
  }

  const currentUrl = images[activeIndex] || images[0];

  return (
    <div className="space-y-3">
      {/* Main Image Viewer */}
      <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
        {failedUrls[currentUrl] ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-slate-400">
            <ImageOff className="h-7 w-7" />
            <span>Image unavailable</span>
          </div>
        ) : (
          <img
            src={currentUrl}
            alt={`${title} - photo ${activeIndex + 1}`}
            onError={() =>
              setFailedUrls((prev) => ({ ...prev, [currentUrl]: true }))
            }
            onClick={() => {
              setZoomed(false);
              setLightboxOpen(true);
            }}
            className="h-full w-full cursor-zoom-in object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        )}

        {/* Counter */}
        <span className="absolute left-4 top-4 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          {activeIndex + 1} / {images.length}
        </span>

        {/* Zoom Button */}
        <button
          type="button"
          onClick={() => {
            setZoomed(false);
            setLightboxOpen(true);
          }}
          aria-label="Zoom image"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm transition hover:bg-white hover:text-emerald-600"
        >
          <Maximize2 className="h-4 w-4" />
        </button>

        {/* Left / Right Controls */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow transition hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow transition hover:bg-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2.5">
          {images.map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`aspect-square overflow-hidden rounded-xl border-2 bg-slate-100 transition ${
                idx === activeIndex
                  ? "border-emerald-600 ring-2 ring-emerald-500/20"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              {failedUrls[url] ? (
                <div className="flex h-full w-full items-center justify-center text-slate-400">
                  <ImageOff className="h-4 w-4" />
                </div>
              ) : (
                <img
                  src={url}
                  alt={`${title} thumbnail ${idx + 1}`}
                  onError={() =>
                    setFailedUrls((prev) => ({ ...prev, [url]: true }))
                  }
                  className="h-full w-full object-cover"
                />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Zoom Modal */}
      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mb-3 flex w-full max-w-5xl items-center justify-between text-white"
          >
            <span className="text-sm font-semibold">
              {title} ({activeIndex + 1} of {images.length})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20"
              >
                {zoomed ? (
                  <>
                    <ZoomOut className="h-4 w-4" />
                    Reset Zoom
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-4 w-4" />
                    Zoom In
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close image viewer"
                className="rounded-xl bg-white/10 p-2 hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[82vh] w-full max-w-5xl flex-1 overflow-auto rounded-2xl p-2"
          >
            <img
              src={currentUrl}
              alt={`${title} enlarged`}
              onClick={() => setZoomed((prev) => !prev)}
              className={`m-auto rounded-xl transition-all duration-300 ${
                zoomed
                  ? "h-auto w-[145%] max-w-none cursor-zoom-out"
                  : "max-h-[78vh] max-w-full cursor-zoom-in object-contain"
              }`}
            />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous image"
                  className="fixed left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next image"
                  className="fixed right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
