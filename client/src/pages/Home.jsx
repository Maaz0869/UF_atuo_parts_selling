import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Car as CarIcon, Wrench, ShieldCheck, Truck } from "lucide-react";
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
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-secondary/40 to-background">
        <div className="container py-20 text-center">
          <span className="inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1 text-xs font-medium text-primary">
            New & Used · Cars & Parts
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
            Find your next ride and the parts to keep it running
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            UF Auto is your one-stop marketplace for quality vehicles and genuine auto parts.
          </p>
          <div className="mt-8 flex justify-center">
            <SearchBar />
          </div>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/cars">Browse Cars <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/parts">Shop Parts</Link>
            </Button>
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
