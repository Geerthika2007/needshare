import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  PackagePlus,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ImageUploader from "../components/ImageUploader";
import { useAuth } from "../hooks/useAuth";
import { ITEM_CATEGORIES, itemService } from "../services/itemService";

export default function AddItemPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState({
    title: "",
    category: "Electronics",
    description: "",
    city: user?.location?.city || "",
    area: user?.location?.area || "",
    pricingType: "FREE",
    pricePerDay: "",
    availability: true,
  });
  const [images, setImages] = useState([]);
  const [loadingItem, setLoadingItem] = useState(isEditMode);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEditMode) return;

    let active = true;
    const fetchItem = async () => {
      try {
        const data = await itemService.getItemById(id);
        const item = data.item;

        if (!active) return;

        const ownerId = item.owner?._id || item.owner;
        if (ownerId !== user?._id && user?.role !== "admin") {
          setLoadError("You are not authorized to edit this listing.");
          setLoadingItem(false);
          return;
        }

        setForm({
          title: item.title || "",
          category: item.category || "Electronics",
          description: item.description || "",
          city: item.location?.city || "",
          area: item.location?.area || "",
          pricingType: item.pricingType || "FREE",
          pricePerDay: item.pricingType === "PAID" ? String(item.pricePerDay || "") : "",
          availability: item.availability !== false,
        });

        setImages(
          (item.images || []).map((url, idx) => ({
            id: `existing-${idx}`,
            kind: "existing",
            url,
            name: `Photo ${idx + 1}`,
          }))
        );
      } catch (err) {
        if (active) {
          setLoadError(err.response?.data?.message || "Failed to load item details.");
        }
      } finally {
        if (active) setLoadingItem(false);
      }
    };

    fetchItem();
    return () => {
      active = false;
    };
  }, [id, isEditMode, user?._id, user?.role]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (images.length < 1) {
      setError("Please upload at least 1 product image before publishing.");
      return;
    }

    if (form.pricingType === "PAID") {
      const priceNum = Number(form.pricePerDay);
      if (!Number.isFinite(priceNum) || priceNum <= 0) {
        setError("Please enter a valid daily rental price greater than 0.");
        return;
      }
    }

    const formData = new FormData();
    formData.append("title", form.title.trim());
    formData.append("category", form.category);
    formData.append("description", form.description.trim());
    formData.append("pricingType", form.pricingType);
    formData.append(
      "pricePerDay",
      form.pricingType === "FREE" ? "0" : String(form.pricePerDay)
    );
    formData.append(
      "location",
      JSON.stringify({
        city: form.city.trim(),
        area: form.area.trim(),
      })
    );
    formData.append("availability", String(form.availability));

    if (isEditMode) {
      const existingUrls = images
        .filter((img) => img.kind === "existing")
        .map((img) => img.url);
      formData.append("existingImages", JSON.stringify(existingUrls));

      let fileIdx = 0;
      const imageOrder = images.map((img) =>
        img.kind === "existing"
          ? { type: "existing", url: img.url }
          : { type: "new", index: fileIdx++ }
      );
      formData.append("imageOrder", JSON.stringify(imageOrder));
    }

    images
      .filter((img) => img.kind === "file")
      .forEach((img) => {
        formData.append("images", img.file);
      });

    setSubmitting(true);
    setUploadProgress(0);

    try {
      const onUploadProgress = (progressEvent) => {
        if (!progressEvent.total) return;
        const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(pct);
      };

      const data = isEditMode
        ? await itemService.updateItem(id, formData, onUploadProgress)
        : await itemService.createItem(formData, onUploadProgress);

      navigate(`/items/${data.item._id}`, {
        state: {
          toast: isEditMode
            ? "Listing updated successfully!"
            : "Your item is now live in the marketplace!",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save item. Please verify your details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingItem) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-sm ring-1 ring-slate-200">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          <span className="text-sm font-medium text-slate-700">Loading listing...</span>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-3 text-xl font-bold text-rose-900">
            Cannot edit listing
          </h1>
          <p className="mt-1 text-sm text-rose-700">{loadError}</p>
          <Link
            to="/marketplace"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <Link
          to={isEditMode ? `/items/${id}` : "/marketplace"}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-600"
        >
          <ArrowLeft className="h-4 w-4" />
          {isEditMode ? "Back to Item Details" : "Back to Marketplace"}
        </Link>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <PackagePlus className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {isEditMode ? "Edit Your Item Listing" : "List an Item on NeedShare"}
            </h1>
            <p className="text-sm text-slate-600">
              Upload real photos of your item and share it for free or a daily rental fee.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Product Images */}
          <ImageUploader
            images={images}
            onChange={setImages}
            uploadProgress={uploadProgress}
            isUploading={submitting}
          />

          {/* Title & Category */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="title"
                className="block text-sm font-semibold text-slate-800"
              >
                Item Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                minLength={3}
                maxLength={120}
                value={form.title}
                onChange={handleChange}
                placeholder="e.g., Canon EOS 1500D DSLR Camera"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="category"
                className="block text-sm font-semibold text-slate-800"
              >
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                {ITEM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="description"
                className="block text-sm font-semibold text-slate-800"
              >
                Description <span className="text-rose-500">*</span>
              </label>
              <span className="text-xs text-slate-400">
                {form.description.length} / 2000
              </span>
            </div>
            <textarea
              id="description"
              name="description"
              rows={4}
              required
              minLength={10}
              maxLength={2000}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the item's condition, included accessories, and pickup guidelines..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          {/* Location */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="city"
                className="block text-sm font-semibold text-slate-800"
              >
                City <span className="text-rose-500">*</span>
              </label>
              <input
                id="city"
                name="city"
                type="text"
                required
                value={form.city}
                onChange={handleChange}
                placeholder="e.g., Bengaluru"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="area"
                className="block text-sm font-semibold text-slate-800"
              >
                Neighborhood / Area (Public)
              </label>
              <input
                id="area"
                name="area"
                type="text"
                value={form.area}
                onChange={handleChange}
                placeholder="e.g., Indiranagar (do not enter private address)"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          {/* Pricing Type */}
          <div>
            <label className="block text-sm font-semibold text-slate-800">
              Pricing Type <span className="text-rose-500">*</span>
            </label>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {[
                {
                  value: "FREE",
                  title: "FREE Sharing",
                  desc: "Neighbors can borrow without rental charges.",
                },
                {
                  value: "PAID",
                  title: "PAID Rental",
                  desc: "Charge a daily rental amount for your item.",
                },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      pricingType: opt.value,
                      pricePerDay: opt.value === "FREE" ? "" : prev.pricePerDay,
                    }))
                  }
                  className={`rounded-2xl border p-4 text-left transition ${
                    form.pricingType === opt.value
                      ? "border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900">{opt.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {form.pricingType === "PAID" && (
            <div className="max-w-xs">
              <label
                htmlFor="pricePerDay"
                className="block text-sm font-semibold text-slate-800"
              >
                Rental Price Per Day (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                id="pricePerDay"
                name="pricePerDay"
                type="number"
                min="1"
                step="any"
                required
                value={form.pricePerDay}
                onChange={handleChange}
                placeholder="250"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          )}

          {/* Availability */}
          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <input
              type="checkbox"
              name="availability"
              checked={form.availability}
              onChange={handleChange}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <div>
              <span className="block text-sm font-semibold text-slate-900">
                Available for borrowing immediately
              </span>
              <span className="text-xs text-slate-500">
                Uncheck if you want to temporarily pause requests for this item.
              </span>
            </div>
          </label>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Link
              to="/marketplace"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              {submitting
                ? isEditMode
                  ? "Saving Changes..."
                  : "Publishing Listing..."
                : isEditMode
                  ? "Save Listing Changes"
                  : "Publish Listing"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
