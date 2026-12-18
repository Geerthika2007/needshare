import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Edit3,
  Loader2,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Tag,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import ImageGallery from "../components/ImageGallery";
import { useAuth } from "../hooks/useAuth";
import { itemService } from "../services/itemService";

export default function ItemDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // "borrow" | "chat" | null
  const [toast, setToast] = useState(location.state?.toast || "");

  useEffect(() => {
    let active = true;
    const loadItem = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await itemService.getItemById(id);
        if (active) setItem(data.item);
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Could not load item details.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadItem();
    return () => {
      active = false;
    };
  }, [id]);

  const isOwner =
    Boolean(user && item?.owner) &&
    (item.owner._id === user._id || item.owner === user._id || user.role === "admin");

  const handleDelete = async () => {
    if (!window.confirm("Delete this listing permanently?")) return;
    setDeleting(true);
    try {
      await itemService.deleteItem(item._id);
      navigate("/my-listings");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete listing.");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-sm ring-1 ring-slate-200">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          <span className="text-sm font-medium text-slate-700">Loading item...</span>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-3 text-xl font-bold text-rose-900">Item unavailable</h1>
          <p className="mt-1 text-sm text-rose-700">{error || "Listing not found."}</p>
          <Link
            to="/marketplace"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const locationText = [item.location?.area, item.location?.city]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </Link>

        {isOwner && (
          <div className="flex items-center gap-2">
            <Link
              to={`/items/${item._id}/edit`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit Listing
            </Link>
            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        )}
      </div>

      {toast && (
        <div className="mb-6 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {toast}
          </span>
          <button type="button" onClick={() => setToast("")}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Product Gallery */}
        <div className="lg:col-span-7">
          <ImageGallery key={item._id} images={item.images} title={item.title} />
        </div>

        {/* Right: Item Info & Buyer Actions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                <Tag className="h-3.5 w-3.5" />
                {item.category}
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  item.availability
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    item.availability ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                {item.availability ? "Available to Borrow" : "Currently Unavailable"}
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {item.title}
            </h1>

            <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
              <MapPin className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{locationText || "Neighborhood shared on approval"}</span>
            </div>

            {/* Pricing Banner */}
            <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Pricing Type
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                    item.pricingType === "FREE"
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-900 text-white"
                  }`}
                >
                  {item.pricingType}
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {item.pricingType === "FREE" ? (
                  <span className="text-emerald-600">FREE to borrow</span>
                ) : (
                  <>
                    ₹{item.pricePerDay}
                    <span className="text-sm font-medium text-slate-500"> / day</span>
                  </>
                )}
              </p>
            </div>

            {/* Description */}
            <div className="mt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                About this item
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>

            {/* Buyer Actions */}
            {!isOwner && (
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={!item.availability}
                  onClick={() => {
                    if (!isAuthenticated) {
                      navigate("/login", { state: { from: location } });
                      return;
                    }
                    setActiveModal("borrow");
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Request to Borrow
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!isAuthenticated) {
                      navigate("/login", { state: { from: location } });
                      return;
                    }
                    setActiveModal("chat");
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat with Owner
                </button>
              </div>
            )}
          </div>

          {/* Owner Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Item Owner
            </h2>
            <div className="mt-3 flex items-center gap-3.5">
              {item.owner?.profileImage ? (
                <img
                  src={item.owner.profileImage}
                  alt={item.owner.name}
                  className="h-12 w-12 rounded-2xl object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <User className="h-6 w-6" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-slate-900">
                  {item.owner?.name || "NeedShare Member"}
                </p>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Verified NeedShare account
                  {item.owner?.location?.city ? ` · ${item.owner.location.city}` : ""}
                </p>
                {item.createdAt && (
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Listed on {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stage 3/5 Interactive Action Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {activeModal === "borrow" ? "Request to Borrow" : "Chat with Owner"}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {activeModal === "borrow" ? (
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <p>
                  You selected <strong className="text-slate-900">{item.title}</strong>{" "}
                  ({item.pricingType === "FREE" ? "FREE" : `₹${item.pricePerDay}/day`}).
                </p>
                <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
                  Date selection, conflict validation, and owner approval requests connect
                  in <strong>Stage 3 (Borrowing Workflow)</strong>.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <p>
                  Listing owner:{" "}
                  <strong className="text-slate-900">{item.owner?.name}</strong>
                </p>
                <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
                  Real-time Socket.IO messaging with conversation history connects in{" "}
                  <strong>Stage 5 (Real-Time Chat)</strong>.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="mt-6 w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
