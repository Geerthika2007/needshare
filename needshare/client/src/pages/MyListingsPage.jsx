import {
  AlertCircle,
  Edit3,
  Eye,
  Loader2,
  MapPin,
  PackageOpen,
  Plus,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { itemService } from "../services/itemService";

export default function MyListingsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const loadMyItems = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await itemService.getMyItems();
      setItems(data.items || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load your listings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMyItems();
  }, [loadMyItems]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item listing?")) return;
    setDeletingId(id);
    try {
      await itemService.deleteItem(id);
      setItems((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete listing.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            My Listed Items
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your uploaded product photos, pricing, and availability.
          </p>
        </div>

        <Link
          to="/items/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          Add New Item
        </Link>
      </div>

      {error && (
        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="mt-10 flex justify-center">
          <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-sm ring-1 ring-slate-200">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
            <span className="text-sm font-medium text-slate-700">
              Loading your listings...
            </span>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <PackageOpen className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900">
            You haven&apos;t listed any items yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Upload photos of items you&apos;d like to share for free or rent out daily to
            neighbors.
          </p>
          <Link
            to="/items/new"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Create Your First Listing
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4">
          {items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.images?.[0]}
                  alt={item.title}
                  className="h-20 w-24 shrink-0 rounded-xl bg-slate-100 object-cover"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                      {item.category}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                      {item.pricingType === "FREE" ? "FREE" : `₹${item.pricePerDay}/day`}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        item.availability ? "text-emerald-600" : "text-amber-600"
                      }`}
                    >
                      {item.availability ? "Available" : "Paused"}
                    </span>
                  </div>
                  <h3 className="mt-1 truncate text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {[item.location?.area, item.location?.city].filter(Boolean).join(", ")} ·{" "}
                    {item.images?.length || 0} photo(s)
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/items/${item._id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View
                </Link>
                <Link
                  to={`/items/${item._id}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Link>
                <button
                  type="button"
                  disabled={deletingId === item._id}
                  onClick={() => handleDelete(item._id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deletingId === item._id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
