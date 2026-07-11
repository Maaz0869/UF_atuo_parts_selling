import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Car as CarIcon, Wrench, ShieldCheck, Truck, Tag, CreditCard, Headphones } from "lucide-react";
import api from "@/lib/api";
import SearchBar from "@/components/SearchBar";
import CarCard from "@/components/CarCard";
import PartCard from "@/components/PartCard";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/feedback";

export default function Home() {
  const [cars, setCars] = useState([]);
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/cars/featured?limit=4"),
      api.get("/parts/featured?limit=4"),
    ])
      .then(([c, p]) => {
        setCars(c.data);
        setParts(p.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero — full-bleed showroom photo with content overlaid on top */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/hero-uf-cars.webp)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/80 to-background" />

        <div className="container relative py-24 text-center">
          <span className="inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1 text-xs font-medium text-primary">
            New & Used · Cars & Parts
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
            Find your next ride and the <span className="text-gradient-gold">parts to keep it running</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            UF Auto is your one-stop marketplace for quality vehicles and genuine auto parts.
          </p>
          <div className="mt-8 flex justify-center">
            <SearchBar />
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/explore">Explore Marketplace <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/cars">Browse Cars</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/parts">Shop Parts</Link>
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
            { icon: CarIcon, label: "New & Used Cars" },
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

      {loading ? (
        <Spinner />
      ) : (
        <>
          {/* Featured cars */}
          <Section title="Featured Cars" to="/cars">
            {cars.map((car) => (
              <CarCard key={car._id} car={car} />
            ))}
          </Section>

          {/* Featured parts */}
          <Section title="Featured Parts" to="/parts">
            {parts.map((part) => (
              <PartCard key={part._id} part={part} />
            ))}
          </Section>
        </>
      )}

      {/* About / Services */}
      <section className="border-t border-border bg-card/40">
        <div className="container py-16">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-wide text-primary">
              What we offer
            </span>
            <h2 className="mx-auto mt-2 w-fit text-3xl font-bold text-gradient-gold">Everything automotive, in one place</h2>
            <p className="mt-3 text-muted-foreground">
              UF Auto makes it simple to buy, sell, and maintain your vehicle. From quality new
              &amp; used cars to genuine spare parts, we connect you with trusted, verified sellers —
              backed by honest service every step of the way.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: CarIcon, title: "Buy Cars", desc: "Browse hundreds of new & used cars from verified sellers, with detailed specs and photos." },
              { icon: Tag, title: "Sell Your Car", desc: "List your vehicle in minutes and reach thousands of ready buyers across the country." },
              { icon: Wrench, title: "Genuine Parts", desc: "Quality OEM & aftermarket parts for every make and model, at fair prices." },
              { icon: CreditCard, title: "Financing & Trade-in", desc: "Flexible finance options and easy trade-ins to get you on the road faster." },
              { icon: Truck, title: "Nationwide Delivery", desc: "We arrange safe delivery of cars and parts right to your doorstep." },
              { icon: Headphones, title: "Dedicated Support", desc: "Our friendly team is here to help you 7 days a week — before and after your purchase." },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/60 hover:shadow-lg hover:shadow-primary/5"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary text-primary">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-xl border border-primary/30 bg-primary/10 p-8 text-center sm:flex-row sm:text-left">
            <div>
              <h3 className="text-xl font-bold">Ready to find your next car?</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Explore the marketplace or list your own vehicle today.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild size="lg">
                <Link to="/explore">Explore Marketplace <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/register">Sell With Us</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Section({ title, to, children }) {
  return (
    <section className="container py-12">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Link to={to} className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
    </section>
  );
}
