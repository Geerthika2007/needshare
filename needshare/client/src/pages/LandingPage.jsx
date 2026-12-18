import {
  ArrowRight,
  Bike,
  BookOpen,
  Camera,
  CheckCircle2,
  Cpu,
  Dumbbell,
  Home,
  Laptop,
  Leaf,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Sprout,
  Wallet,
  Wrench,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ItemCard from "../components/ItemCard";
import { useAuth } from "../hooks/useAuth";
import { itemService } from "../services/itemService";

const CATEGORIES = [
  { name: "Books", icon: BookOpen, desc: "Textbooks, novels & study guides" },
  { name: "Laptops", icon: Laptop, desc: "Workstations, MacBooks & tablets" },
  { name: "Cameras", icon: Camera, desc: "DSLRs, lenses, tripods & gimbals" },
  { name: "Bicycles", icon: Bike, desc: "City bikes, MTBs & e-cycles" },
  { name: "Tools", icon: Wrench, desc: "Drills, ladders & DIY kits" },
  { name: "Electronics", icon: Cpu, desc: "Projectors, speakers & consoles" },
  { name: "Sports Equipment", icon: Dumbbell, desc: "Camping gear, rackets & kits" },
  { name: "Home Appliances", icon: Home, desc: "Cleaners, mixers & heaters" },
  { name: "Farming Equipment", icon: Sprout, desc: "Sprayers, tillers & garden tools" },
];

const STEPS = [
  {
    step: "01",
    title: "Search Nearby",
    desc: "Find books, tools, laptops, or gear shared by trusted neighbors near you.",
  },
  {
    step: "02",
    title: "Request Dates",
    desc: "Pick start and end dates—borrow for FREE or pay a fair daily rental.",
  },
  {
    step: "03",
    title: "Connect & Pick Up",
    desc: "Owner approves your request, you coordinate handoff, and put the item to work.",
  },
  {
    step: "04",
    title: "Return & Review",
    desc: "Return the item on time and leave an honest review to grow community trust.",
  },
];

const BENEFITS = [
  {
    icon: Wallet,
    title: "Spend Way Less",
    desc: "Borrow rarely used gear for free or a fraction of retail instead of buying new.",
  },
  {
    icon: Leaf,
    title: "Promote Sustainability",
    desc: "Every shared tool or appliance cuts down manufacturing waste and clutter.",
  },
  {
    icon: ShieldCheck,
    title: "Built for Trust",
    desc: "Role-based accounts, verified profiles, and mutual reviews keep sharing safe.",
  },
  {
    icon: Sparkles,
    title: "AI-Assisted Discovery",
    desc: "Smart search and NeedShare AI Assistant help you find the best local options fast.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "I needed a DSLR camera for a 3-day college event. Borrowing locally saved me thousands compared to buying.",
    name: "Aarav Mehta",
    role: "Borrower",
  },
  {
    quote:
      "My power drill sat idle in the garage for months. Now neighbors borrow it and I earn extra income effortlessly.",
    name: "Priya Nair",
    role: "Owner / Lender",
  },
  {
    quote:
      "Between textbooks and weekend bicycles, NeedShare turned our neighborhood into a genuinely helpful community.",
    name: "Rohan Kulkarni",
    role: "Community Member",
  },
];

export default function LandingPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [featuredItems, setFeaturedItems] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    itemService
      .getItems({ limit: 6 })
      .then((data) => {
        if (active) setFeaturedItems(data.items || []);
      })
      .catch(() => {
        if (active) setFeaturedItems([]);
      })
      .finally(() => {
        if (active) setLoadingFeatured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/marketplace?search=${encodeURIComponent(q)}` : "/marketplace");
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/80 via-white to-slate-50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700">
              <Leaf className="h-3.5 w-3.5" />
              Peer-to-Peer Borrowing & Lending Platform
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Don&apos;t Buy Everything.{" "}
              <span className="text-emerald-600">Borrow What You Need.</span>
            </h1>

            <p className="mt-5 text-lg text-slate-600 sm:text-xl">
              Share more, spend less, and build a smarter community.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearch}
              className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-emerald-900/5 sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3">
                <Search className="h-5 w-5 shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Try 'laptop for 3 days', 'camera', or 'power drill'..."
                  className="w-full bg-transparent py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Explore Items
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                FREE &amp; PAID listings
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-emerald-600" />
                Local neighborhood pickup
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Secure JWT &amp; verified accounts
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Explore Categories
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Discover everyday essentials shared by people in your area.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
          >
            Browse all items
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map(({ name, icon: Icon, desc }) => (
            <Link
              key={name}
              to={`/marketplace?category=${encodeURIComponent(name)}`}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{name}</h3>
                  <p className="mt-1 text-sm text-slate-600">{desc}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Items */}
      <section className="border-y border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Featured Items Nearby
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Real items uploaded by community members—ready to borrow.
              </p>
            </div>
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
            >
              View full marketplace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
                />
              ))}
            </div>
          ) : featuredItems.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredItems.map((item) => (
                <ItemCard key={item._id} item={item} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-dashed border-emerald-300 bg-emerald-50/50 p-8 text-center sm:p-12">
              <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-700">
                Marketplace Ready
              </span>
              <h3 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">
                Be the First Neighbor to List an Item
              </h3>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
                Upload photos of an item you&apos;d like to share for FREE or rent daily.
                Your listing will appear right here for nearby borrowers.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to={isAuthenticated ? "/items/new" : "/register"}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  {isAuthenticated ? "List an Item Now" : "Create Free Account"}
                </Link>
                <Link
                  to="/marketplace"
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Explore Marketplace
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            How NeedShare Works
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Four simple steps from finding what you need to returning it safely.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-xs font-extrabold text-white">
                {item.step}
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why NeedShare */}
      <section id="why-needshare" className="bg-slate-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Why NeedShare?
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Designed for affordability, sustainability, and neighbor-to-neighbor trust.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-800 bg-slate-800/60 p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Community Voices
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            How borrowers and lenders make everyday sharing work.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <p className="text-sm leading-relaxed text-slate-700">&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-sm font-bold text-slate-900">{t.name}</p>
                <p className="text-xs font-medium text-emerald-600">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
