import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Package, Tag, Mail, CheckCircle2 } from "lucide-react";
import api from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/feedback";
import { formatPrice, PLACEHOLDER_IMG } from "@/lib/utils";

export default function PartDetail() {
  const { id } = useParams();
  const [part, setPart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .get(`/parts/${id}`)
      .then((res) => setPart(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (error || !part)
    return (
      <div className="container py-16 text-center">
        <p className="text-muted-foreground">{error || "Part not found."}</p>
        <Button asChild className="mt-4"><Link to="/parts">Back to parts</Link></Button>
      </div>
    );

  const images = part.images?.length ? part.images : [{ url: PLACEHOLDER_IMG }];
  const inStock = part.stock > 0;

  return (
    <div className="container py-8">
      <Link to="/parts" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> Back to parts
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted">
            <img src={images[active].url} alt={part.name} className="h-full w-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActive(i)} className={`h-20 w-24 shrink-0 overflow-hidden rounded-md border-2 ${i === active ? "border-primary" : "border-transparent"}`}>
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center gap-2">
            <Badge variant={part.condition === "new" ? "default" : "secondary"} className="capitalize">{part.condition}</Badge>
            <span className="flex items-center gap-1 text-sm text-muted-foreground"><Tag className="h-3 w-3" /> {part.category} · {part.brand}</span>
          </div>
          <h1 className="mt-2 text-3xl font-bold">{part.name}</h1>
          <p className="mt-3 text-4xl font-bold text-primary">{formatPrice(part.price)}</p>

          <div className="mt-4 flex items-center gap-2 text-sm">
            <Package className="h-4 w-4 text-muted-foreground" />
            {inStock ? <span className="text-emerald-400">{part.stock} in stock</span> : <span className="text-destructive">Out of stock</span>}
          </div>

          {part.compatibleModels?.length > 0 && (
            <div className="mt-6">
              <h2 className="font-semibold">Compatible with</h2>
              <ul className="mt-2 space-y-1">
                {part.compatibleModels.map((m, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" /> {m}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {part.description && (
            <div className="mt-6">
              <h2 className="font-semibold">Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{part.description}</p>
            </div>
          )}

          <div className="mt-6 rounded-lg border border-border bg-card p-5">
            <h2 className="font-semibold">Order or Inquire</h2>
            <p className="mt-1 text-sm text-muted-foreground">Seller: {part.sellerId?.name || "UF Auto Seller"}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button disabled={!inStock} asChild={inStock}>
                {inStock ? (
                  <a href={`mailto:${part.sellerId?.email || "sales@ufauto.com"}?subject=Order: ${encodeURIComponent(part.name)}`}>
                    <Mail className="h-4 w-4" /> Buy / Inquire
                  </a>
                ) : (
                  <span>Out of stock</span>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
