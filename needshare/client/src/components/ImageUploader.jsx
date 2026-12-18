import {
  AlertCircle,
  Camera,
  ImagePlus,
  RefreshCw,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const MAX_IMAGES = 5;
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const formatBytes = (bytes) => {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function ImageUploader({
  images,
  onChange,
  uploadProgress = 0,
  isUploading = false,
}) {
  const galleryInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const replaceInputRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [replaceIndex, setReplaceIndex] = useState(null);
  const createdUrlsRef = useRef(new Set());

  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const validateFile = (file) => {
    const mime = (file.type || "").toLowerCase();
    const name = file.name || "";
    const hasExt = /\.[a-z0-9]+$/i.test(name);
    const extMatch = /\.(jpe?g|png|webp)$/i.test(name);

    if ((mime && !ALLOWED_TYPES.has(mime)) || (hasExt && !extMatch) || (!mime && !extMatch)) {
      return `"${file.name}" is unsupported. Use JPG, JPEG, PNG, or WEBP.`;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return `"${file.name}" exceeds the 5 MB per-image limit.`;
    }
    return null;
  };

  const addFiles = (fileList) => {
    setValidationError("");
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const remainingSlots = MAX_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setValidationError(`Maximum ${MAX_IMAGES} images allowed per item.`);
      return;
    }

    const accepted = [];
    const errors = [];

    for (const file of incoming.slice(0, remainingSlots)) {
      const err = validateFile(file);
      if (err) {
        errors.push(err);
      } else {
        const previewUrl = URL.createObjectURL(file);
        createdUrlsRef.current.add(previewUrl);
        accepted.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          kind: "file",
          file,
          previewUrl,
          name: file.name,
          size: file.size,
        });
      }
    }

    if (incoming.length > remainingSlots) {
      errors.push(
        `Only ${remainingSlots} more image(s) could be added (max ${MAX_IMAGES}).`
      );
    }

    if (errors.length > 0) {
      setValidationError(errors[0]);
    }

    if (accepted.length > 0) {
      onChange([...images, ...accepted]);
    }
  };

  const handleRemove = (index) => {
    setValidationError("");
    const target = images[index];
    if (target?.kind === "file" && target.previewUrl) {
      URL.revokeObjectURL(target.previewUrl);
      createdUrlsRef.current.delete(target.previewUrl);
    }
    onChange(images.filter((_, i) => i !== index));
  };

  const handleSetCover = (index) => {
    if (index <= 0 || index >= images.length || isUploading) return;
    const selected = images[index];
    const reordered = [selected, ...images.filter((_, i) => i !== index)];
    onChange(reordered);
  };

  const triggerReplace = (index) => {
    setReplaceIndex(index);
    replaceInputRef.current?.click();
  };

  const handleReplaceFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || replaceIndex === null) return;

    setValidationError("");
    const err = validateFile(file);
    if (err) {
      setValidationError(err);
      setReplaceIndex(null);
      return;
    }

    const updated = images.map((item, idx) => {
      if (idx !== replaceIndex) return item;
      if (item.kind === "file" && item.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
        createdUrlsRef.current.delete(item.previewUrl);
      }
      const previewUrl = URL.createObjectURL(file);
      createdUrlsRef.current.add(previewUrl);
      return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        kind: "file",
        file,
        previewUrl,
        name: file.name,
        size: file.size,
      };
    });

    onChange(updated);
    setReplaceIndex(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (isUploading) return;
    addFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="block text-sm font-semibold text-slate-800">
            Product Photos <span className="text-rose-500">*</span>
          </label>
          <p className="text-xs text-slate-500">
            Upload 1 to {MAX_IMAGES} real photos of your item (JPG, JPEG, PNG, WEBP · max
            5 MB each).
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            images.length > 0
              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {images.length} / {MAX_IMAGES} selected
        </span>
      </div>

      {/* Drag and Drop Area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isUploading) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${
          isDragging
            ? "border-emerald-500 bg-emerald-50/70"
            : "border-slate-300 bg-slate-50/70 hover:border-emerald-400"
        }`}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm ring-1 ring-slate-200">
          <UploadCloud className="h-6 w-6" />
        </div>
        <p className="mt-3 text-sm font-semibold text-slate-800">
          Drag &amp; drop product photos here
        </p>
        <p className="mt-1 text-xs text-slate-500">
          or choose photos from your device gallery or take one with your camera
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={isUploading || images.length >= MAX_IMAGES}
            onClick={() => galleryInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus className="h-4 w-4" />
            Choose Photos
          </button>

          <button
            type="button"
            disabled={isUploading || images.length >= MAX_IMAGES}
            onClick={() => cameraInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Camera className="h-4 w-4" />
            Take Photo
          </button>
        </div>

        {/* Hidden Inputs */}
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          ref={replaceInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="hidden"
          onChange={handleReplaceFile}
        />
      </div>

      {validationError && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Upload Progress Indicator */}
      {isUploading && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-800">
            <span>
              {uploadProgress >= 100
                ? "Finalizing upload to Cloudinary & saving listing..."
                : "Uploading photos securely to Cloudinary..."}
            </span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-emerald-200">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-200"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Image Preview Cards */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {images.map((item, idx) => {
            const src = item.kind === "existing" ? item.url : item.previewUrl;
            return (
              <div
                key={item.id}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="aspect-square w-full overflow-hidden bg-slate-100">
                  <img
                    src={src}
                    alt={item.name || `Item photo ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>

                {idx === 0 ? (
                  <span className="absolute left-2 top-2 rounded-md bg-emerald-600/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow">
                    Cover
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => handleSetCover(idx)}
                    title="Set as cover photo"
                    className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-slate-900/70 px-2 py-0.5 text-[10px] font-semibold text-white opacity-90 transition hover:bg-emerald-600 disabled:opacity-40 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <Star className="h-2.5 w-2.5" />
                    Set Cover
                  </button>
                )}

                <div className="flex items-center justify-between gap-1 border-t border-slate-100 px-2.5 py-2">
                  <span className="truncate text-[11px] font-medium text-slate-600">
                    {item.kind === "existing" ? "Saved photo" : formatBytes(item.size)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => triggerReplace(idx)}
                      title="Replace photo"
                      className="rounded-lg p-1 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-40"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => handleRemove(idx)}
                      title="Remove photo"
                      className="rounded-lg p-1 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
