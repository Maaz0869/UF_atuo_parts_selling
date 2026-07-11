import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Store, Phone, MapPin, Save, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { store } from "@/lib/demoStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

/**
 * Seller profile — shop details shown to buyers on each listing's
 * "Contact Seller" panel. Stored per user in the demo store.
 */
export default function SellerProfile() {
  const { user } = useAuth();
  const [form, setForm] = useState(() => ({
    shopName: "",
    phone: "",
    location: "",
    about: "",
    ...(store.getProfile(user?._id) || {}),
  }));
  const [saved, setSaved] = useState(false);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setSaved(false);
  };

  const submit = (e) => {
    e.preventDefault();
    store.saveProfile(user._id, form);
    setSaved(true);
  };

  return (
    <div className="container max-w-2xl py-8">
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </Link>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Store className="h-5 w-5 text-primary" /> Seller Profile
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            This information appears to buyers on your car & part listings.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Shop / Dealer name</Label>
              <Input value={form.shopName} onChange={set("shopName")} placeholder="e.g. UF Cars" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> Phone / WhatsApp</Label>
                <Input value={form.phone} onChange={set("phone")} placeholder="+27 82 000 0000" />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Location</Label>
                <Input value={form.location} onChange={set("location")} placeholder="City, Country" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>About</Label>
              <Textarea value={form.about} onChange={set("about")} placeholder="Tell buyers about your business…" />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit">
                <Save className="h-4 w-4" /> Save Profile
              </Button>
              {saved && (
                <span className="flex items-center gap-1 text-sm text-emerald-500">
                  <CheckCircle2 className="h-4 w-4" /> Saved
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
