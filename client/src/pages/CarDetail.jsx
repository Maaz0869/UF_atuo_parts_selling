import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Gauge, Fuel, Calendar, Cog, Mail, Phone } from "lucide-react";
import api from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/feedback";
import { formatPrice, PLACEHOLDER_IMG } from "@/lib/utils";

export default function CarDetail() {
  const { id } = useParams();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .get(`/cars/${id}`)
      .then((res) => setCar(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (error || !car)
    return (
      <div className="container py-16 text-center">
        <p className="text-muted-foreground">{error || "Car not found."}</p>
        <Button asChild className="mt-4"><Link to="/cars">Back to cars</Link></Button>
      </div>
    );

  const images = car.images?.length ? car.images : [{ url: PLACEHOLDER_IMG }];

  const specs = [
    { icon: Calendar, label: "Year", value: car.year },
    { icon: Gauge, label: "Mileage", value: `${car.mileage?.toLocaleString()} km` },
    { icon: Fuel, label: "Fuel", value: car.fuelType },
    { icon: Cog, label: "Transmission", value: car.transmission },
  ];

  return (
    <div className="container py-8">
      <Link to="/cars" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> Back to cars
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted">
            <img src={images[active].url} alt={car.title} className="h-full w-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-md border-2 ${i === active ? "border-primary" : "border-transparent"}`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex items-center gap-2">
            <Badge variant={car.condition === "new" ? "default" : "secondary"} className="capitalize">{car.condition}</Badge>
            <span className="text-sm text-muted-foreground">{car.brand} · {car.model}</span>
          </div>
          <h1 className="mt-2 text-3xl font-bold">{car.title}</h1>
          <p className="mt-3 text-4xl font-bold text-primary">{formatPrice(car.price)}</p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {specs.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 rounded-md border border-border bg-card p-3">
                <Icon className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="font-medium capitalize">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {car.description && (
            <div className="mt-6">
              <h2 className="font-semibold">Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{car.description}</p>
            </div>
          )}

          {/* Seller contact / inquiry */}
          <div className="mt-6 rounded-lg border border-border bg-card p-5">
            <h2 className="font-semibold">Contact Seller</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {car.sellerId?.name || "UF Auto Seller"}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild>
                <a href={`mailto:${car.sellerId?.email || "sales@ufauto.com"}?subject=Inquiry about ${encodeURIComponent(car.title)}`}>
                  <Mail className="h-4 w-4" /> Email Seller
                </a>
              </Button>
              <Button variant="outline">
                <Phone className="h-4 w-4" /> Request Callback
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
