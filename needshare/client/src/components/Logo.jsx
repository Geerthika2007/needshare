import { Handshake } from "lucide-react";
import { Link } from "react-router-dom";

export default function Logo({ className = "" }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 group ${className}`}>
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm transition-transform group-hover:scale-105">
        <Handshake className="h-5 w-5" />
      </span>
      <div className="leading-tight">
        <span className="block text-lg font-extrabold tracking-tight text-slate-900">
          Need<span className="text-emerald-600">Share</span>
        </span>
        <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
          Borrow Anything, Share Everything
        </span>
      </div>
    </Link>
  );
}
