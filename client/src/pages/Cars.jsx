import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import api from "@/lib/api";
import CarCard from "@/components/CarCard";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Spinner, EmptyState } from "@/components/ui/feedback";

const CAR_BRANDS = ["Toyota", "Honda", "Ford", "Tesla", "BMW", "Mercedes", "Nissan", "Hyundai", "Chevrolet"];

export default function Cars() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState({ items: [], pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  // Local form state mirrors the URL query
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    brand: searchParams.get("brand") || "",
    condition: searchParams.get("condition") || "",
    fuelType: searchParams.get("fuelType") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    minYear: searchParams.get("minYear") || "",
    sort: searchParams.get("sort") || "newest",
  });

  const page = Number(searchParams.get("page") || 1);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/cars?${searchParams.toString()}`)
      .then((res) => setData(res.data))
      .catch(() => setData({ items: [], pages: 1, total: 0 }))
      .finally(() => setLoading(false));
  }, [searchParams]);

  const applyFilters = (e) => {
    e?.preventDefault();
    const params = {};
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params[k] = v;
    });
    setSearchParams(params);
  };

  const reset = () => {
    setFilters({ search: "", brand: "", condition: "", fuelType: "", minPrice: "", maxPrice: "", minYear: "", sort: "newest" });
    setSearchParams({});
  };

  const set = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }));

  const goToPage = (p) => {
    const params = Object.fromEntries(searchParams.entries());
    params.page = p;
    setSearchParams(params);
  };

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold text-gradient-gold w-fit">Cars</h1>
      <p className="mt-1 text-muted-foreground">{data.total} vehicles available</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Filters */}
        <aside>
          <form onSubmit={applyFilters} className="space-y-4 rounded-lg border border-border bg-card p-5">
            <div className="flex items-center gap-2 font-semibold">
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </div>

            <div className="space-y-1.5">
              <Label>Search</Label>
              <Input value={filters.search} onChange={set("search")} placeholder="Title, brand, model" />
            </div>

            <div className="space-y-1.5">
              <Label>Brand</Label>
              <Select value={filters.brand} onChange={set("brand")}>
                <option value="">All brands</option>
                {CAR_BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Condition</Label>
              <Select value={filters.condition} onChange={set("condition")}>
                <option value="">New & Used</option>
                <option value="new">New</option>
                <option value="used">Used</option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Fuel type</Label>
              <Select value={filters.fuelType} onChange={set("fuelType")}>
                <option value="">Any</option>
                <option value="petrol">Petrol</option>
                <option value="diesel">Diesel</option>
                <option value="electric">Electric</option>
                <option value="hybrid">Hybrid</option>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label>Min price</Label>
                <Input type="number" value={filters.minPrice} onChange={set("minPrice")} placeholder="0" />
              </div>
              <div className="space-y-1.5">
                <Label>Max price</Label>
                <Input type="number" value={filters.maxPrice} onChange={set("maxPrice")} placeholder="Any" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Min year</Label>
              <Input type="number" value={filters.minYear} onChange={set("minYear")} placeholder="e.g. 2018" />
            </div>

            <div className="flex gap-2 pt-2">
              <Button type="submit" className="w-full">Apply</Button>
              <Button type="button" variant="outline" onClick={reset}>Reset</Button>
            </div>
          </form>
        </aside>

        {/* Results */}
        <div>
          <div className="mb-4 flex justify-end">
            <Select value={filters.sort} onChange={(e) => { set("sort")(e); const p = Object.fromEntries(searchParams.entries()); p.sort = e.target.value; setSearchParams(p); }} className="w-48">
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="year_desc">Year: Newest</option>
            </Select>
          </div>

          {loading ? (
            <Spinner />
          ) : data.items.length === 0 ? (
            <EmptyState title="No cars match your filters" subtitle="Try widening your search." />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {data.items.map((car) => <CarCard key={car._id} car={car} />)}
              </div>
              {data.pages > 1 && (
                <Pagination page={page} pages={data.pages} onChange={goToPage} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Pagination({ page, pages, onChange }) {
  return (
    <div className="mt-8 flex items-center justify-center gap-2">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      <span className="text-sm text-muted-foreground">Page {page} of {pages}</span>
      <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next
      </Button>
    </div>
  );
}
