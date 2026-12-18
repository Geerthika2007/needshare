import {
  CheckCircle2,
  Layers,
  Lock,
  Package,
  PlusCircle,
  ShieldCheck,
  Store,
  UserCog,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const ROADMAP = [
  { stage: "Stage 1", title: "Project Setup & JWT Auth", status: "Active" },
  { stage: "Stage 2", title: "Item Listing, Marketplace & Cloudinary", status: "Active" },
  { stage: "Stage 3", title: "Borrowing Workflow & Approvals", status: "Next" },
  { stage: "Stage 4", title: "Gemini AI Assistant & Recommendations", status: "Upcoming" },
  { stage: "Stage 5", title: "Leaflet Maps, Socket.IO Chat & Razorpay", status: "Upcoming" },
  { stage: "Stage 6", title: "Admin Dashboard, Testing & Deploy", status: "Upcoming" },
];

export default function DashboardPlaceholderPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Authenticated Session ({user?.role})
            </span>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
              Welcome, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Your MongoDB account and JWT authorization are live.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
            >
              <Store className="h-4 w-4" />
              Marketplace
            </Link>
            <Link
              to="/items/new"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <PlusCircle className="h-4 w-4" />
              List an Item
            </Link>
            <Link
              to="/my-listings"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
            >
              <Package className="h-4 w-4" />
              My Listings
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
            >
              <UserCog className="h-4 w-4" />
              Profile
            </Link>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-700">
            <Layers className="h-4 w-4 text-emerald-600" />
            NeedShare Build Progress
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ROADMAP.map((item) => (
              <div
                key={item.stage}
                className={`rounded-2xl border p-4 ${
                  item.status === "Active"
                    ? "border-emerald-200 bg-emerald-50/70"
                    : "border-slate-200 bg-slate-50/60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500">{item.stage}</span>
                  {item.status === "Active" ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                      <Lock className="h-3 w-3" />
                      {item.status}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm font-bold text-slate-900">{item.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
