import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Car, Wrench } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner, EmptyState } from "@/components/ui/feedback";
import { formatPrice, PLACEHOLDER_IMG } from "@/lib/utils";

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

  const items = tab === "cars" ? cars : parts;

  return (
    <div className="container py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Seller Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Manage your listings</p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link to="/dashboard/new/cars"><Plus className="h-4 w-4" /> Add Car</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/dashboard/new/parts"><Plus className="h-4 w-4" /> Add Part</Link>
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 border-b border-border">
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
            <ListingRow key={item._id} item={item} type={tab} onDelete={() => remove(tab, item._id)} />
          ))}
        </div>
      )}
    </div>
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

function ListingRow({ item, type, onDelete }) {
  const img = item.images?.[0]?.url || PLACEHOLDER_IMG;
  const title = type === "cars" ? item.title : item.name;
  return (
    <div className="flex items-center gap-4 rounded-lg border border-border bg-card p-3">
      <img src={img} alt={title} className="h-16 w-20 shrink-0 rounded-md object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{title}</p>
        <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
          <span className="font-semibold text-primary">{formatPrice(item.price)}</span>
          <Badge variant={item.condition === "new" ? "default" : "secondary"} className="capitalize">{item.condition}</Badge>
        </div>
      </div>
      <div className="flex gap-2">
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
