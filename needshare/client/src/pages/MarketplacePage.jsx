import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MapPin,
  PackageOpen,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ItemCard from "../components/ItemCard";
import { useAuth } from "../hooks/useAuth";
import { ITEM_CATEGORIES, itemService } from "../services/itemService";

export default function MarketplacePage() {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "All",
    location: searchParams.get("location") || "",
    pricingType: searchParams.get("pricingType") || "",
    availability: searchParams.get("availability") || "",
    sort: searchParams.get("sort") || "newest",
    page: Math.max(1, Number(searchParams.get("page")) || 1),
  });

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchItems = useCallback(async (activeFilters) => {
    setLoading(true);
    setError("");
    try {
      const params = { page: activeFilters.page || 1 };
      if (activeFilters.search.trim()) params.search = activeFilters.search.trim();
      if (activeFilters.category && activeFilters.category !== "All") {
        params.category = activeFilters.category;
      }
      if (activeFilters.location.trim()) params.location = activeFilters.location.trim();
      if (activeFilters.pricingType) params.pricingType = activeFilters.pricingType;
      if (activeFilters.availability) params.availability = activeFilters.availability;
      if (activeFilters.sort) params.sort = activeFilters.sort;

      const data = await itemService.getItems(params);
      setItems(data.items || []);
      setPagination(
        data.pagination || {
          total: (data.items || []).length,
          page: activeFilters.page || 1,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load marketplace listings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems(filters);
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchItems, filters]);

  const syncSearchParams = (next) => {
    const nextParams = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (
        v &&
        v !== "All" &&
        !(k === "sort" && v === "newest") &&
        !(k === "page" && Number(v) <= 1)
      ) {
        nextParams.set(k, String(v));
      }
    });
    setSearchParams(nextParams, { replace: true });
  };

  const updateFilter = (key, value) => {
    const next = {
      ...filters,
      [key]: value,
      page: key === "page" ? value : 1,
    };
    setFilters(next);
    syncSearchParams(next);
  };

  const resetFilters = () => {
    const cleared = {
      search: "",
      category: "All",
      location: "",
      pricingType: "",
      availability: "",
      sort: "newest",
      page: 1,
    };
    setFilters(cleared);
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            NeedShare Marketplace
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse real items shared by neighbors nearby—borrow for FREE or rent daily.
          </p>
        </div>

        <Link
          to={isAuthenticated ? "/items/new" : "/register"}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          List an Item
        </Link>
      </div>

      {/* Filters Panel */}
      <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
              placeholder="Search cameras, laptops, tools..."
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.location}
              onChange={(e) => updateFilter("location", e.target.value)}
              placeholder="City or area..."
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <select
            value={filters.category}
            onChange={(e) => updateFilter("category", e.target.value)}
            aria-label="Filter by category"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            <option value="All">All Categories</option>
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={filters.pricingType}
            onChange={(e) => updateFilter("pricingType", e.target.value)}
            aria-label="Filter by pricing type"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            <option value="">FREE &amp; PAID</option>
            <option value="FREE">FREE Only</option>
            <option value="PAID">PAID Only</option>
          </select>

          <select
            value={filters.sort}
            onChange={(e) => updateFilter("sort", e.target.value)}
            aria-label="Sort listings"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
              <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-600" />
              {loading ? "Searching..." : `${pagination.total || items.length} item(s) found`}
            </span>

            <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={filters.availability === "true"}
                onChange={(e) =>
                  updateFilter("availability", e.target.checked ? "true" : "")
                }
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              Available only
            </label>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset filters
          </button>
        </div>
      </div>

      {/* Content States */}
      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <div className="aspect-[4/3] bg-slate-200" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-24 rounded bg-slate-200" />
                <div className="h-5 w-3/4 rounded bg-slate-200" />
                <div className="h-3 w-1/2 rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h2 className="mt-3 text-lg font-bold text-rose-900">
            Unable to load listings
          </h2>
          <p className="mt-1 text-sm text-rose-700">{error}</p>
          <button
            type="button"
            onClick={() => fetchItems(filters)}
            className="mt-4 rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Try Again
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <PackageOpen className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900">
            No matching items found
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Try clearing your filters or be the first neighbor to list an item in this
            category!
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Clear Filters
            </button>
            <Link
              to={isAuthenticated ? "/items/new" : "/register"}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              List an Item
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={filters.page <= 1}
                onClick={() => updateFilter("page", filters.page - 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <span className="text-xs font-semibold text-slate-600">
                Page {pagination.page || filters.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={filters.page >= pagination.totalPages}
                onClick={() => updateFilter("page", filters.page + 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
