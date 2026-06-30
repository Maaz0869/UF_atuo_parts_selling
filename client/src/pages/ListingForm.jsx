import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Upload, X } from "lucide-react";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ErrorBanner, Spinner } from "@/components/ui/feedback";

const CAR_DEFAULTS = {
  title: "", brand: "", model: "", year: new Date().getFullYear(), price: "",
  condition: "used", mileage: 0, fuelType: "petrol", transmission: "automatic", description: "",
};
const PART_DEFAULTS = {
  name: "", category: "", brand: "", compatibleModels: "", price: "",
  condition: "new", stock: 1, description: "",
};

export default function ListingForm() {
  const { type, id } = useParams(); // type: "cars" | "parts"
  const isCar = type === "cars";
  const editing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(isCar ? CAR_DEFAULTS : PART_DEFAULTS);
  const [files, setFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);

  // Load the listing when editing
  useEffect(() => {
    if (!editing) return;
    api
      .get(`/${type}/${id}`)
      .then((res) => {
        const d = res.data;
        if (isCar) {
          setForm({
            title: d.title, brand: d.brand, model: d.model, year: d.year, price: d.price,
            condition: d.condition, mileage: d.mileage, fuelType: d.fuelType,
            transmission: d.transmission, description: d.description || "",
          });
        } else {
          setForm({
            name: d.name, category: d.category, brand: d.brand,
            compatibleModels: (d.compatibleModels || []).join(", "),
            price: d.price, condition: d.condition, stock: d.stock, description: d.description || "",
          });
        }
        setExistingImages(d.images || []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [editing, id, type, isCar]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onFiles = (e) => {
    setFiles(Array.from(e.target.files).slice(0, 6));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      files.forEach((file) => fd.append("images", file));

      if (editing) {
        await api.put(`/${type}/${id}`, fd);
      } else {
        await api.post(`/${type}`, fd);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="container max-w-2xl py-8">
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </Link>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>{editing ? "Edit" : "Add"} {isCar ? "Car" : "Part"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <ErrorBanner message={error} />

            {isCar ? (
              <>
                <Field label="Title"><Input required value={form.title} onChange={set("title")} placeholder="e.g. Toyota Corolla 2022" /></Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Brand"><Input required value={form.brand} onChange={set("brand")} /></Field>
                  <Field label="Model"><Input required value={form.model} onChange={set("model")} /></Field>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Year"><Input type="number" required value={form.year} onChange={set("year")} /></Field>
                  <Field label="Price (USD)"><Input type="number" required value={form.price} onChange={set("price")} /></Field>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Condition">
                    <Select value={form.condition} onChange={set("condition")}>
                      <option value="new">New</option>
                      <option value="used">Used</option>
                    </Select>
                  </Field>
                  <Field label="Mileage (km)"><Input type="number" value={form.mileage} onChange={set("mileage")} /></Field>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Fuel type">
                    <Select value={form.fuelType} onChange={set("fuelType")}>
                      <option value="petrol">Petrol</option>
                      <option value="diesel">Diesel</option>
                      <option value="electric">Electric</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="other">Other</option>
                    </Select>
                  </Field>
                  <Field label="Transmission">
                    <Select value={form.transmission} onChange={set("transmission")}>
                      <option value="automatic">Automatic</option>
                      <option value="manual">Manual</option>
                    </Select>
                  </Field>
                </div>
              </>
            ) : (
              <>
                <Field label="Name"><Input required value={form.name} onChange={set("name")} placeholder="e.g. Brembo Brake Pads" /></Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Category"><Input required value={form.category} onChange={set("category")} placeholder="e.g. Brakes" /></Field>
                  <Field label="Brand"><Input required value={form.brand} onChange={set("brand")} /></Field>
                </div>
                <Field label="Compatible models (comma-separated)">
                  <Input value={form.compatibleModels} onChange={set("compatibleModels")} placeholder="Toyota Corolla 2015-2020, Honda Civic 2016-2021" />
                </Field>
                <div className="grid grid-cols-3 gap-4">
                  <Field label="Price (USD)"><Input type="number" required value={form.price} onChange={set("price")} /></Field>
                  <Field label="Stock"><Input type="number" value={form.stock} onChange={set("stock")} /></Field>
                  <Field label="Condition">
                    <Select value={form.condition} onChange={set("condition")}>
                      <option value="new">New</option>
                      <option value="used">Used</option>
                    </Select>
                  </Field>
                </div>
              </>
            )}

            <Field label="Description">
              <Textarea value={form.description} onChange={set("description")} placeholder="Add details buyers should know…" />
            </Field>

            {/* Existing images (edit mode) */}
            {existingImages.length > 0 && (
              <div>
                <Label>Current images</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {existingImages.map((img, i) => (
                    <img key={i} src={img.url} alt="" className="h-16 w-20 rounded-md border border-border object-cover" />
                  ))}
                </div>
              </div>
            )}

            {/* Image upload */}
            <div>
              <Label htmlFor="images">{editing ? "Add more images" : "Images"}</Label>
              <label htmlFor="images" className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border bg-background py-6 text-sm text-muted-foreground hover:border-primary">
                <Upload className="h-4 w-4" /> Click to upload (up to 6 images)
              </label>
              <input id="images" type="file" accept="image/*" multiple className="hidden" onChange={onFiles} />
              {files.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {files.map((f, i) => (
                    <span key={i} className="flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs">
                      {f.name}
                      <button type="button" onClick={() => setFiles(files.filter((_, idx) => idx !== i))}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={saving} className="flex-1">
                {saving ? "Saving…" : editing ? "Save changes" : "Create listing"}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate("/dashboard")}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
