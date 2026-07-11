import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, Sparkles, Flame, ShieldCheck, Car, Wrench, Truck,
  Cog, Disc3, Waves, Zap, CarFront, LifeBuoy,
} from "lucide-react";
import api from "@/lib/api";
import SearchBar from "@/components/SearchBar";
import CarCard from "@/components/CarCard";
import PartCard from "@/components/PartCard";
import { Button } from "@/components/ui/button";
import { store } from "@/lib/demoStore";
import { Spinner, EmptyState } from "@/components/ui/feedback";

const CAR_BRANDS = [
  { name: "Toyota", domain: "toyota.com" },
  { name: "Honda", domain: "honda.com" },
  { name: "Ford", domain: "ford.com" },
  { name: "Tesla", domain: "tesla.com" },
  { name: "BMW", domain: "bmw.com" },
  { name: "Mercedes", domain: "mercedes-benz.com" },
  { name: "Nissan", domain: "nissanusa.com" },
  { name: "Hyundai", domain: "hyundai.com" },
  { name: "Audi", domain: "audi.com" },
  { name: "Volkswagen", domain: "vw.com" },
  { name: "Kia", domain: "kia.com" },
  { name: "Chevrolet", domain: "chevrolet.com" },
  { name: "Mazda", domain: "mazdausa.com" },
  { name: "Subaru", domain: "subaru.co.jp" },
  { name: "Lexus", domain: "lexus.com" },
  { name: "Jeep", domain: "jeep.co.uk" },
  { name: "Volvo", domain: "volvocars.com" },
  { name: "Porsche", domain: "porsche.com" },
  { name: "Land Rover", domain: "landrover.com" },
  { name: "Jaguar", domain: "jaguar.com" },
  { name: "Mitsubishi", domain: "mitsubishicars.com" },
  { name: "Suzuki", domain: "suzuki.com" },
  { name: "Renault", domain: "renault.com" },
  { name: "Peugeot", domain: "peugeot.com" },
  { name: "Ferrari", domain: "ferrari.net" },
  { name: "Lamborghini", domain: "lamborghini.com" },
];
const PART_CATEGORIES = [
  { name: "Engine", icon: Cog },
  { name: "Brakes", icon: Disc3 },
  { name: "Suspension", icon: Waves },
  { name: "Electrical", icon: Zap },
  { name: "Body", icon: CarFront },
  { name: "Tyres", icon: LifeBuoy },
];
const PRICE_RANGES = [
  { label: "Under $20k", to: "/cars?maxPrice=20000" },
  { label: "$20k–$40k", to: "/cars?minPrice=20000&maxPrice=40000" },
  { label: "$40k+", to: "/cars?minPrice=40000" },
];

/**
 * Guest "Explore" dashboard — a single place where a visitor sees everything:
 * headline stats, quick category shortcuts, and grids of cars and parts.
 * Public: no login required.
 */
export default function Explore() {
  const [tab, setTab] = useState("all"); // all | cars | parts
  const [cars, setCars] = useState([]);
  const [parts, setParts] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [totals, setTotals] = useState({ cars: 0, parts: 0 });
  const [loading, setLoading] = useState(true);
  const [slide, setSlide] = useState(0);
  // Hero images are admin-managed (stored in the demo store).
  const [heroImages] = useState(() => store.heroImages());

  // Auto-rotate the hero slideshow every 5 seconds.
  useEffect(() => {
    if (heroImages.length <= 1) return;
    const id = setInterval(() => {
      setSlide((s) => (s + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(id);
  }, [heroImages.length]);

  useEffect(() => {
    Promise.all([
      api.get("/cars?sort=newest"),
      api.get("/parts?sort=newest"),
      api.get("/cars/featured?limit=4"),
    ])
      .then(([c, p, f]) => {
        setCars(c.data.items || []);
        setParts(p.data.items || []);
        setFeatured(f.data || []);
        setTotals({ cars: c.data.total || 0, parts: p.data.total || 0 });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero — auto-rotating slideshow with content overlaid on top */}
      <section className="relative overflow-hidden border-b border-border bg-background">
        {heroImages.map((src, i) => (
          <div
            key={src + i}
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-700 ${
              i === slide ? "opacity-100" : "opacity-0"
            }`}
            style={{ backgroundImage: `url(${src})` }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/80 to-background" />

        <div className="container relative py-16 text-center">
          <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-4 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Guest Dashboard
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight md:text-5xl">
            Explore the <span className="text-gradient-gold">Marketplace</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Everything in one place — browse cars and parts, no account needed.
          </p>
          <div className="mt-8 flex justify-center">
            <SearchBar />
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/cars">Browse Cars <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/parts">Shop Parts</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/register">Sell With Us</Link>
            </Button>
          </div>

          {/* Quick stats */}
          <div className="mx-auto mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-border/60 pt-8">
            {[
              { value: "500+", label: "Vehicles" },
              { value: "2,000+", label: "Parts" },
              { value: "50+", label: "Verified Sellers" },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-bold text-primary">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="border-b border-border">
        <div className="container grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
          {[
            { icon: ShieldCheck, label: "Verified Sellers" },
            { icon: Car, label: "New & Used Cars" },
            { icon: Wrench, label: "Genuine Parts" },
            { icon: Truck, label: "Nationwide" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-secondary text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-sm font-medium">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Body */}
      <div className="container py-8">
      {/* Featured / Trending */}
      {/* (stat cards removed — quick stats now live in the hero) */}
      {!loading && featured.length > 0 && (
        <section className="mt-8">
          <div className="mb-4 flex items-center gap-2">
            <Flame className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold">Trending this week</h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((car) => (
              <CarCard key={car._id} car={car} />
            ))}
          </div>
        </section>
      )}

      {/* Quick categories */}
      <div className="mt-8 space-y-4">
        <div>
          <p className="mb-2 text-sm font-semibold text-muted-foreground">Popular car brands</p>
          <div className="flex flex-wrap gap-3">
            {CAR_BRANDS.map((b) => (
              <BrandLogo key={b.name} name={b.name} domain={b.domain} />
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-muted-foreground">Part categories</p>
          <div className="flex flex-wrap gap-2">
            {PART_CATEGORIES.map(({ name, icon: Icon }) => (
              <Link
                key={name}
                to={`/parts?category=${encodeURIComponent(name)}`}
                className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm hover:border-primary hover:text-primary"
              >
                <Icon className="h-4 w-4 text-primary" /> {name}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-6">
          <div>
            <p className="mb-2 text-sm font-semibold text-muted-foreground">Car budget</p>
            <div className="flex flex-wrap gap-2">
              {PRICE_RANGES.map((r) => (
                <Link
                  key={r.label}
                  to={r.to}
                  className="rounded-full border border-border bg-card px-3 py-1 text-sm hover:border-primary hover:text-primary"
                >
                  {r.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-muted-foreground">Condition</p>
            <div className="flex flex-wrap gap-2">
              <Link to="/cars?condition=new" className="rounded-full border border-border bg-card px-3 py-1 text-sm hover:border-primary hover:text-primary">New cars</Link>
              <Link to="/cars?condition=used" className="rounded-full border border-border bg-card px-3 py-1 text-sm hover:border-primary hover:text-primary">Used cars</Link>
              <Link to="/parts?condition=new" className="rounded-full border border-border bg-card px-3 py-1 text-sm hover:border-primary hover:text-primary">New parts</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex gap-2 border-b border-border">
        {[
          { key: "all", label: "All" },
          { key: "cars", label: `Cars (${totals.cars})` },
          { key: "parts", label: `Parts (${totals.parts})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="mt-6 space-y-12">
          {(tab === "all" || tab === "cars") && (
            <ListingSection
              title="Cars"
              to="/cars"
              empty="No cars yet"
              items={cars}
              render={(car) => <CarCard key={car._id} car={car} />}
            />
          )}
          {(tab === "all" || tab === "parts") && (
            <ListingSection
              title="Parts"
              to="/parts"
              empty="No parts yet"
              items={parts}
              render={(part) => <PartCard key={part._id} part={part} />}
            />
          )}
        </div>
      )}
      </div>
    </div>
  );
}

/** A brand shortcut shown as a logo tile (falls back to the brand name). */
function BrandLogo({ name, domain }) {
  const [failed, setFailed] = useState(false);
  return (
    <Link
      to={`/cars?brand=${encodeURIComponent(name)}`}
      title={name}
      className="flex h-16 w-24 items-center justify-center rounded-lg border border-border bg-white p-3 transition hover:border-primary hover:shadow-md hover:shadow-primary/10"
    >
      {failed ? (
        <span className="text-sm font-semibold text-slate-800">{name}</span>
      ) : (
        <img
          src={`https://icons.duckduckgo.com/ip3/${domain}.ico`}
          alt={`${name} logo`}
          loading="lazy"
          className="max-h-9 max-w-full object-contain"
          onError={() => setFailed(true)}
        />
      )}
    </Link>
  );
}

function ListingSection({ title, to, items, render, empty }) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Button asChild variant="ghost" size="sm">
          <Link to={to}>
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
      {items.length === 0 ? (
        <EmptyState title={empty} subtitle="Check back soon." />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map(render)}
        </div>
      )}
    </section>
  );
}
