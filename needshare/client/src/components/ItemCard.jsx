import { ArrowRight, ImageOff, Images, MapPin, User } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

export default function ItemCard({ item }) {
  const [imgError, setImgError] = useState(false);
  const coverImage = item.images?.[0];
  const photoCount = item.images?.length || 0;
  const locationText = [item.location?.area, item.location?.city]
    .filter(Boolean)
    .join(", ");

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md">
      <Link
        to={`/items/${item._id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100"
      >
        {coverImage && !imgError ? (
          <img
            src={coverImage}
            alt={item.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1 text-xs text-slate-400">
            <ImageOff className="h-5 w-5" />
            <span>No image available</span>
          </div>
        )}

        {/* Pricing Badge */}
        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-extrabold shadow-sm ${
            item.pricingType === "FREE"
              ? "bg-emerald-600 text-white"
              : "bg-slate-900/90 text-white"
          }`}
        >
          {item.pricingType === "FREE" ? "FREE" : `₹${item.pricePerDay}/day`}
        </span>

        {/* Photo count badge */}
        {photoCount > 1 && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            <Images className="h-3 w-3" />
            {photoCount}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
            {item.category}
          </span>
          <span
            className={`inline-flex items-center gap-1 text-xs font-semibold ${
              item.availability ? "text-emerald-600" : "text-amber-600"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                item.availability ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            {item.availability ? "Available" : "Unavailable"}
          </span>
        </div>

        <Link to={`/items/${item._id}`} className="mt-3 block">
          <h3 className="line-clamp-1 text-base font-bold text-slate-900 group-hover:text-emerald-700">
            {item.title}
          </h3>
        </Link>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{locationText || "Location shared on request"}</span>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <div className="flex min-w-0 items-center gap-2">
            {item.owner?.profileImage ? (
              <img
                src={item.owner.profileImage}
                alt={item.owner.name}
                className="h-6 w-6 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <User className="h-3.5 w-3.5" />
              </span>
            )}
            <span className="truncate text-xs font-medium text-slate-600">
              {item.owner?.name || "Community Owner"}
            </span>
          </div>

          <Link
            to={`/items/${item._id}`}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
