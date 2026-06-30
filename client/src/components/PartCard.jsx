import { Link } from "react-router-dom";
import { Package, Tag } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice, PLACEHOLDER_IMG } from "@/lib/utils";

export default function PartCard({ part }) {
  const img = part.images?.[0]?.url || PLACEHOLDER_IMG;
  const inStock = part.stock > 0;

  return (
    <Link to={`/parts/${part._id}`} className="group">
      <Card className="overflow-hidden transition-all hover:border-primary/60 hover:shadow-lg hover:shadow-primary/5">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <img
            src={img}
            alt={part.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <Badge
            variant={part.condition === "new" ? "default" : "secondary"}
            className="absolute left-3 top-3 capitalize"
          >
            {part.condition}
          </Badge>
        </div>
        <CardContent className="p-4">
          <p className="flex items-center gap-1 text-xs uppercase tracking-wide text-muted-foreground">
            <Tag className="h-3 w-3" /> {part.category} · {part.brand}
          </p>
          <h3 className="mt-1 line-clamp-1 font-semibold">{part.name}</h3>
          <p className="mt-2 text-xl font-bold text-primary">{formatPrice(part.price)}</p>
          <div className="mt-3 flex items-center gap-1 text-xs">
            <Package className="h-3.5 w-3.5 text-muted-foreground" />
            {inStock ? (
              <span className="text-emerald-400">{part.stock} in stock</span>
            ) : (
              <span className="text-destructive">Out of stock</span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
