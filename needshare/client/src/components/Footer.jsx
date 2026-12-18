import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600">
              NeedShare helps neighbors borrow everyday items instead of buying new ones—saving
              money, reducing waste, and strengthening local communities.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <a href="/#categories" className="hover:text-emerald-600">
                  Explore Categories
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-emerald-600">
                  How It Works
                </a>
              </li>
              <li>
                <a href="/#why-needshare" className="hover:text-emerald-600">
                  Why NeedShare?
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/register" className="hover:text-emerald-600">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-emerald-600">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-emerald-600">
                  Profile Settings
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} NeedShare. Borrow Anything, Share Everything.</p>
          <p>Built for sustainable local communities.</p>
        </div>
      </div>
    </footer>
  );
}
