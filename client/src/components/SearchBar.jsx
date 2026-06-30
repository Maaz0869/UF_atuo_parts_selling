import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

/**
 * Global search bar. Lets the user search cars or parts by keyword.
 */
export default function SearchBar() {
  const [term, setTerm] = useState("");
  const [type, setType] = useState("cars");
  const navigate = useNavigate();

  const submit = (e) => {
    e.preventDefault();
    const q = term.trim();
    navigate(`/${type}${q ? `?search=${encodeURIComponent(q)}` : ""}`);
  };

  return (
    <form onSubmit={submit} className="flex w-full max-w-2xl items-center gap-2">
      <Select value={type} onChange={(e) => setType(e.target.value)} className="w-28 shrink-0">
        <option value="cars">Cars</option>
        <option value="parts">Parts</option>
      </Select>
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search by name, brand or model…"
          className="pl-9"
        />
      </div>
      <Button type="submit">Search</Button>
    </form>
  );
}
