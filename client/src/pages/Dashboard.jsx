import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Car, Wrench, BadgeDollarSign, CheckCircle2, RotateCcw, ShoppingBag, PackageX, PackagePlus, Store, BarChart3 } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner, EmptyState } from "@/components/ui/feedback";
import { formatPrice, PLACEHOLDER_IMG, imgFallback } from "@/lib/utils";
import { store } from "@/lib/demoStore";

export default function Dashboard() {
  const [tab, setTab] = useState("cars");
  const [cars, setCars] = useState([]);
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([api.get("/cars/mine/list"), api.get("/parts/mine/list")])
      .then(([c, p]) => {
        setCars(c.data);
        setParts(p.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const remove = async (type, id) => {
    if (!confirm("Delete this listing? This cannot be undone.")) return;
    await api.delete(`/${type}/${id}`);
    load();
  };

  const toggleSold = async (type, item) => {
    const markingSold = !item.sold;
    await api.put(`/${type}/${item._id}`, { sold: markingSold });
    if (markingSold) {
      // Record a sale for the reports/billing.
      store.addSale({
        sellerId: item.sellerId?._id,
        itemType: type === "cars" ? "car" : "part",
        itemName: type === "cars" ? item.title : item.name,
        buyer: "",
        amount: item.price,
      });
    }
    load();
  };

  const toggleStock = async (item) => {
    let newStock;
    if (item.stock > 0) {
      newStock = 0; // mark out of stock
    } else {
      const q = prompt("Restock quantity?", "10");
      if (q === null) return;
      newStock = Math.max(0, parseInt(q, 10) || 0);
    }
    await api.put(`/parts/${item._id}`, { stock: newStock });
    load();
  };

  const items = tab === "cars" ? cars : parts;
  const all = [...cars, ...parts];
  const totalValue = all.reduce((sum, it) => sum + (it.price || 0), 0);
  const soldCount = all.filter((it) => it.sold).length;

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gradient-gold w-fit">Seller Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Manage your own listings</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="ghost">
            <Link to="/explore"><ShoppingBag className="h-4 w-4" /> Browse Marketplace</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/dashboard/reports"><BarChart3 className="h-4 w-4" /> Sales & Reports</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/dashboard/profile"><Store className="h-4 w-4" /> Edit Profile</Link>
          </Button>
          <Button asChild>
            <Link to="/dashboard/new/cars"><Plus className="h-4 w-4" /> Add Car</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/dashboard/new/parts"><Plus className="h-4 w-4" /> Add Part</Link>
          </Button>
        </div>
      </div>

      {/* Stats overview */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Car} label="Cars" value={cars.length} />
        <StatCard icon={Wrench} label="Parts" value={parts.length} />
        <StatCard icon={BadgeDollarSign} label="Total Value" value={formatPrice(totalValue)} />
        <StatCard icon={CheckCircle2} label="Sold" value={soldCount} />
      </div>

      {/* Tabs */}
      <div className="mt-8 flex gap-2 border-b border-border">
        <TabButton active={tab === "cars"} onClick={() => setTab("cars")} icon={Car} label={`Cars (${cars.length})`} />
        <TabButton active={tab === "parts"} onClick={() => setTab("parts")} icon={Wrench} label={`Parts (${parts.length})`} />
      </div>

      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <div className="mt-6">
          <EmptyState title={`No ${tab} yet`} subtitle="Create your first listing to get started." />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {items.map((item) => (
            <ListingRow
              key={item._id}
              item={item}
              type={tab}
              onDelete={() => remove(tab, item._id)}
              onToggleSold={() => toggleSold(tab, item)}
              onToggleStock={() => toggleStock(item)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <span className="flex h-11 w-11 items-center justify-center rounded-md bg-secondary text-primary">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xl font-bold">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${active ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
    >
      <Icon className="h-4 w-4" /> {label}
    </button>
  );
}

function ListingRow({ item, type, onDelete, onToggleSold, onToggleStock }) {
  const img = item.images?.[0]?.url || PLACEHOLDER_IMG;
  const title = type === "cars" ? item.title : item.name;
  const isPart = type === "parts";
  const outOfStock = isPart && !(item.stock > 0);
  const dimmed = item.sold || outOfStock;

  return (
    <div className={`flex items-center gap-4 rounded-lg border border-border bg-card p-3 ${dimmed ? "opacity-70" : ""}`}>
      <div className="relative h-16 w-20 shrink-0">
        <img src={img} alt={title} onError={imgFallback} className="h-16 w-20 rounded-md object-cover" />
        {(item.sold || outOfStock) && (
          <span className="absolute inset-0 flex items-center justify-center rounded-md bg-black/60 text-center text-[10px] font-bold uppercase leading-tight text-white">
            {item.sold ? "Sold" : "Out of stock"}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{title}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="font-semibold text-primary">{formatPrice(item.price)}</span>
          <Badge variant={item.condition === "new" ? "default" : "secondary"} className="capitalize">{item.condition}</Badge>
          {isPart && (
            outOfStock
              ? <Badge variant="destructive">Out of stock</Badge>
              : <span className="text-xs text-emerald-500">{item.stock} in stock</span>
          )}
          {item.sold && <Badge variant="secondary">Sold</Badge>}
        </div>
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        {isPart ? (
          <Button size="sm" variant={outOfStock ? "outline" : "secondary"} onClick={onToggleStock} title={outOfStock ? "Restock this part" : "Mark out of stock"}>
            {outOfStock ? (
              <><PackagePlus className="h-4 w-4" /> Restock</>
            ) : (
              <><PackageX className="h-4 w-4" /> Out of Stock</>
            )}
          </Button>
        ) : (
          <Button size="sm" variant={item.sold ? "outline" : "secondary"} onClick={onToggleSold} title={item.sold ? "Mark as available" : "Mark as sold"}>
            {item.sold ? (
              <><RotateCcw className="h-4 w-4" /> Available</>
            ) : (
              <><CheckCircle2 className="h-4 w-4" /> Mark Sold</>
            )}
          </Button>
        )}
        <Button asChild size="icon" variant="outline">
          <Link to={`/dashboard/edit/${type}/${item._id}`}><Pencil className="h-4 w-4" /></Link>
        </Button>
        <Button size="icon" variant="destructive" onClick={onDelete}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
