import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft, Download, FileText, BadgeDollarSign, ShoppingCart,
  CalendarDays, CalendarClock, Plus, Receipt,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { store } from "@/lib/demoStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { formatPrice } from "@/lib/utils";

const dayKey = (iso) => new Date(iso).toISOString().slice(0, 10); // YYYY-MM-DD
const monthKey = (iso) => new Date(iso).toISOString().slice(0, 7); // YYYY-MM

/** Trigger a CSV file download from an array of rows (array of arrays). */
function downloadCSV(filename, rows) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Open a clean printable invoice in a new window (user can Save as PDF). */
function printInvoice({ sellerName, sellerInfo, buyer, items, number, date }) {
  const total = items.reduce((s, it) => s + it.amount * (it.qty || 1), 0);
  const rows = items
    .map(
      (it) => `<tr>
        <td>${it.name}</td>
        <td style="text-align:center">${it.qty || 1}</td>
        <td style="text-align:right">${formatPrice(it.amount)}</td>
        <td style="text-align:right">${formatPrice(it.amount * (it.qty || 1))}</td>
      </tr>`
    )
    .join("");
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${number}</title>
    <style>
      body{font-family:Arial,Helvetica,sans-serif;color:#111;max-width:720px;margin:40px auto;padding:0 24px}
      .top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #f59e0b;padding-bottom:16px}
      h1{margin:0;font-size:28px}.brand span{color:#f59e0b}
      .muted{color:#666;font-size:13px}
      table{width:100%;border-collapse:collapse;margin-top:24px}
      th,td{padding:10px;border-bottom:1px solid #e5e7eb;font-size:14px}
      th{text-align:left;background:#f9fafb}
      .total{margin-top:16px;text-align:right;font-size:18px;font-weight:bold}
      .foot{margin-top:40px;color:#888;font-size:12px;text-align:center}
    </style></head><body>
      <div class="top">
        <div><h1 class="brand">UF <span>AUTO</span></h1><p class="muted">${sellerName}${sellerInfo ? "<br>" + sellerInfo : ""}</p></div>
        <div style="text-align:right"><h2 style="margin:0">INVOICE</h2><p class="muted">#${number}<br>${new Date(date).toLocaleDateString()}</p></div>
      </div>
      <p style="margin-top:20px"><strong>Billed to:</strong> ${buyer || "Walk-in customer"}</p>
      <table>
        <thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Price</th><th style="text-align:right">Amount</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="total">Total: ${formatPrice(total)}</p>
      <p class="foot">Thank you for your business — UF Auto · Cars &amp; Parts</p>
    </body></html>`;
  const w = window.open("", "_blank", "width=800,height=900");
  if (!w) return alert("Please allow pop-ups to print the invoice.");
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 300);
}

export default function SellerReports() {
  const { user } = useAuth();
  const profile = store.getProfile(user?._id);
  const sellerName = profile?.shopName || user?.name || "UF Auto Seller";
  const sellerInfo = [profile?.phone, profile?.location].filter(Boolean).join(" · ");

  const [sales, setSales] = useState(() => store.getSales(user?._id));
  const [showBill, setShowBill] = useState(false);

  // Summary figures
  const today = new Date().toISOString().slice(0, 10);
  const thisMonth = new Date().toISOString().slice(0, 7);
  const total = sales.reduce((s, x) => s + x.amount, 0);
  const todayTotal = sales.filter((s) => dayKey(s.date) === today).reduce((s, x) => s + x.amount, 0);
  const monthTotal = sales.filter((s) => monthKey(s.date) === thisMonth).reduce((s, x) => s + x.amount, 0);

  // Group helper
  const groupTotals = (keyFn) => {
    const map = {};
    sales.forEach((s) => {
      const k = keyFn(s.date);
      map[k] = map[k] || { count: 0, amount: 0 };
      map[k].count += 1;
      map[k].amount += s.amount;
    });
    return Object.entries(map).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  };

  const downloadDaily = () => {
    const rows = [["Date", "Sales", "Total (USD)"], ...groupTotals(dayKey).map(([k, v]) => [k, v.count, v.amount])];
    downloadCSV(`uf-auto-daily-sales.csv`, rows);
  };
  const downloadMonthly = () => {
    const rows = [["Month", "Sales", "Total (USD)"], ...groupTotals(monthKey).map(([k, v]) => [k, v.count, v.amount])];
    downloadCSV(`uf-auto-monthly-sales.csv`, rows);
  };
  const downloadAll = () => {
    const rows = [
      ["Date", "Type", "Item", "Buyer", "Amount (USD)"],
      ...sales.map((s) => [dayKey(s.date), s.itemType, s.itemName, s.buyer || "", s.amount]),
    ];
    downloadCSV(`uf-auto-all-sales.csv`, rows);
  };

  const invoiceForSale = (s) =>
    printInvoice({
      sellerName, sellerInfo, buyer: s.buyer, number: s._id.replace("sale-", "INV-"),
      date: s.date, items: [{ name: s.itemName, qty: 1, amount: s.amount }],
    });

  return (
    <div className="container py-8">
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gradient-gold w-fit">Sales & Reports</h1>
          <p className="mt-1 text-muted-foreground">Track your sales and generate invoices</p>
        </div>
        <Button onClick={() => setShowBill(true)}>
          <Plus className="h-4 w-4" /> New Bill
        </Button>
      </div>

      {/* Summary */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat icon={BadgeDollarSign} label="Total Revenue" value={formatPrice(total)} />
        <Stat icon={ShoppingCart} label="Total Sales" value={sales.length} />
        <Stat icon={CalendarClock} label="This Month" value={formatPrice(monthTotal)} />
        <Stat icon={CalendarDays} label="Today" value={formatPrice(todayTotal)} />
      </div>

      {/* Downloads */}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="outline" onClick={downloadDaily}><Download className="h-4 w-4" /> Daily Report (CSV)</Button>
        <Button variant="outline" onClick={downloadMonthly}><Download className="h-4 w-4" /> Monthly Report (CSV)</Button>
        <Button variant="ghost" onClick={downloadAll}><FileText className="h-4 w-4" /> All Sales (CSV)</Button>
      </div>

      {/* Sales table */}
      <div className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">Recent Sales</h2>
        {sales.length === 0 ? (
          <EmptyState title="No sales yet" subtitle="Mark a car as sold to record a sale." />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-card text-left text-muted-foreground">
                <tr>
                  <th className="p-3">Date</th>
                  <th className="p-3">Item</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Buyer</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((s) => (
                  <tr key={s._id} className="border-t border-border">
                    <td className="p-3 text-muted-foreground">{dayKey(s.date)}</td>
                    <td className="p-3 font-medium">{s.itemName}</td>
                    <td className="p-3"><Badge variant="secondary" className="capitalize">{s.itemType}</Badge></td>
                    <td className="p-3 text-muted-foreground">{s.buyer || "—"}</td>
                    <td className="p-3 text-right font-semibold text-primary">{formatPrice(s.amount)}</td>
                    <td className="p-3 text-right">
                      <Button size="sm" variant="outline" onClick={() => invoiceForSale(s)}>
                        <Receipt className="h-4 w-4" /> Invoice
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showBill && (
        <BillModal
          onClose={() => setShowBill(false)}
          onCreate={(bill, alsoRecord) => {
            printInvoice({
              sellerName, sellerInfo, buyer: bill.buyer, number: "INV-" + Date.now().toString().slice(-6),
              date: new Date().toISOString(), items: [{ name: bill.item, qty: bill.qty, amount: bill.price }],
            });
            if (alsoRecord) {
              store.addSale({ sellerId: user._id, itemType: "other", itemName: bill.item, buyer: bill.buyer, amount: bill.price * bill.qty });
              setSales(store.getSales(user._id));
            }
            setShowBill(false);
          }}
        />
      )}
    </div>
  );
}

function Stat({ icon: Icon, label, value }) {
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

function BillModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ buyer: "", item: "", qty: 1, price: "" });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (record) => {
    if (!form.item || !form.price) return;
    onCreate(
      { buyer: form.buyer.trim(), item: form.item.trim(), qty: Number(form.qty) || 1, price: Number(form.price) || 0 },
      record
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <Card className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <CardContent className="p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Receipt className="h-5 w-5 text-primary" /> New Bill / Invoice
          </h2>
          <div className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Label>Buyer name</Label>
              <Input value={form.buyer} onChange={set("buyer")} placeholder="Customer name" />
            </div>
            <div className="space-y-1.5">
              <Label>Item / description</Label>
              <Input value={form.item} onChange={set("item")} placeholder="e.g. Toyota Corolla 2022" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Quantity</Label>
                <Input type="number" min="1" value={form.qty} onChange={set("qty")} />
              </div>
              <div className="space-y-1.5">
                <Label>Unit price (USD)</Label>
                <Input type="number" value={form.price} onChange={set("price")} placeholder="0" />
              </div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button variant="secondary" onClick={() => submit(false)}>Print Only</Button>
            <Button onClick={() => submit(true)}>Save & Print</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
