import { useEffect, useState } from "react";
import { Users, Car, Wrench, Trash2 } from "lucide-react";
import api from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner, EmptyState } from "@/components/ui/feedback";
import { formatPrice } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState("users");
  const [stats, setStats] = useState({ users: 0, cars: 0, parts: 0 });
  const [users, setUsers] = useState([]);
  const [cars, setCars] = useState([]);
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get("/admin/stats"),
      api.get("/admin/users"),
      api.get("/admin/cars"),
      api.get("/admin/parts"),
    ])
      .then(([s, u, c, p]) => {
        setStats(s.data);
        setUsers(u.data);
        setCars(c.data);
        setParts(p.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const changeRole = async (id, role) => {
    await api.put(`/admin/users/${id}/role`, { role });
    load();
  };

  const deleteUser = async (id) => {
    if (!confirm("Delete this user and all their listings?")) return;
    await api.delete(`/admin/users/${id}`);
    load();
  };

  const deleteListing = async (type, id) => {
    if (!confirm("Delete this listing?")) return;
    await api.delete(`/${type}/${id}`);
    load();
  };

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      {/* Stat cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={Users} label="Users" value={stats.users} />
        <StatCard icon={Car} label="Cars" value={stats.cars} />
        <StatCard icon={Wrench} label="Parts" value={stats.parts} />
      </div>

      {/* Tabs */}
      <div className="mt-8 flex gap-2 border-b border-border">
        {["users", "cars", "parts"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`border-b-2 px-4 py-2 text-sm font-medium capitalize transition-colors ${tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="mt-6">
          {tab === "users" && (
            users.length === 0 ? <EmptyState title="No users" /> : (
              <div className="space-y-2">
                {users.map((u) => (
                  <div key={u._id} className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{u.name}</p>
                      <p className="truncate text-sm text-muted-foreground">{u.email}</p>
                    </div>
                    <Select
                      value={u.role}
                      onChange={(e) => changeRole(u._id, e.target.value)}
                      className="w-32"
                      disabled={u._id === user._id}
                    >
                      <option value="buyer">Buyer</option>
                      <option value="seller">Seller</option>
                      <option value="admin">Admin</option>
                    </Select>
                    <Button size="icon" variant="destructive" disabled={u._id === user._id} onClick={() => deleteUser(u._id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )
          )}

          {tab === "cars" && (
            <AdminListings items={cars} type="cars" labelKey="title" onDelete={deleteListing} />
          )}
          {tab === "parts" && (
            <AdminListings items={parts} type="parts" labelKey="name" onDelete={deleteListing} />
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <span className="flex h-12 w-12 items-center justify-center rounded-md bg-secondary text-primary">
          <Icon className="h-6 w-6" />
        </span>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function AdminListings({ items, type, labelKey, onDelete }) {
  if (items.length === 0) return <EmptyState title={`No ${type}`} />;
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item._id} className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{item[labelKey]}</p>
            <p className="text-sm text-muted-foreground">
              by {item.sellerId?.name || "Unknown"} · {item.sellerId?.email || ""}
            </p>
          </div>
          <span className="font-semibold text-primary">{formatPrice(item.price)}</span>
          <Badge variant={item.condition === "new" ? "default" : "secondary"} className="capitalize">{item.condition}</Badge>
          <Button size="icon" variant="destructive" onClick={() => onDelete(type, item._id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}
