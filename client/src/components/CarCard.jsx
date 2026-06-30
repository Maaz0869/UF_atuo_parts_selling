import { Link } from "react-router-dom";
import { Gauge, Fuel, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice, PLACEHOLDER_IMG } from "@/lib/utils";

export default function CarCard({ car }) {
  const img = car.images?.[0]?.url || PLACEHOLDER_IMG;

  return (
    <Link to={`/cars/${car._id}`} className="group">
      <Card className="overflow-hidden transition-all hover:border-primary/60 hover:shadow-lg hover:shadow-primary/5">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <img
            src={img}
            alt={car.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <Badge
            variant={car.condition === "new" ? "default" : "secondary"}
            className="absolute left-3 top-3 capitalize"
          >
            {car.condition}
          </Badge>
        </div>
        <CardContent className="p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {car.brand} · {car.model}
          </p>
          <h3 className="mt-1 line-clamp-1 font-semibold">{car.title}</h3>
          <p className="mt-2 text-xl font-bold text-primary">{formatPrice(car.price)}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {car.year}</span>
            <span className="flex items-center gap-1"><Gauge className="h-3.5 w-3.5" /> {car.mileage?.toLocaleString()} km</span>
            <span className="flex items-center gap-1 capitalize"><Fuel className="h-3.5 w-3.5" /> {car.fuelType}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
