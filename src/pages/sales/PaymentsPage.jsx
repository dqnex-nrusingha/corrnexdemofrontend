import { useState } from "react";
import { Search, SlidersHorizontal, ChevronDown } from "lucide-react";
import PaymentsTable, { SalesTabs, payments, STATUSES, METHODS } from "./PaymentsTable";

const emptyFilters = { method: "", from: "", to: "" };
const inputClass = "rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm";

export default function PaymentsPage() {
  const [status, setStatus] = useState("");
  const [statusOpen, setStatusOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState(emptyFilters);

  const query = search.trim().toLowerCase();
  const rows = payments.filter(
    (p) =>
      (!status || p.status === status) &&
      (!filters.method || p.method === filters.method) &&
      (!filters.from || p.paymentDate >= filters.from) &&
      (!filters.to || p.paymentDate <= filters.to) &&
      [p.id, p.customerName, p.invoiceNumber].some((v) => v.toLowerCase().includes(query))
  );

  const setFilter = (key) => (e) => setFilters({ ...filters, [key]: e.target.value });
  const title = status ? `${status} Payments` : "All Payments";

  return (
    <main className="relative flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden bg-[#f4f7f9] p-1.5">
      <SalesTabs />

      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0 rounded-xl border border-gray-200 bg-white px-8 py-3 shadow-sm">
        <div className="relative">
          <button type="button" onClick={() => setStatusOpen(!statusOpen)} className="flex items-center space-x-1">
            <h2 className="bg-gradient-to-r from-[#ff7a59] via-[#d54a88] to-[#402de8] bg-clip-text text-xl font-bold tracking-tight text-transparent">
              {title}
            </h2>
            <ChevronDown className={`h-5 w-5 text-[#8b5cf6] transition-transform ${statusOpen ? "rotate-180" : ""}`} />
          </button>

          {statusOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setStatusOpen(false)} />
              <div className="absolute left-0 top-full z-50 mt-2 w-56 rounded-xl border border-gray-100 bg-white p-2 shadow-xl">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setStatus(status === s ? "" : s);
                      setStatusOpen(false);
                    }}
                    className={`w-full rounded-lg px-3 py-2 text-left text-[13px] text-[#1a233a] ${
                      status === s ? "bg-gradient-to-r from-[#fdf0ee] to-[#eeecfd]" : "hover:bg-gray-50"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search payment, customer or invoice..."
              className="w-80 rounded-full text-[13px] border border-gray-200 bg-gray-50 py-2 pl-11 pr-4 outline-none"
            />
          </div>
          <button type="button" onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-2 ${inputClass}`}>
            <SlidersHorizontal size={16} /> Filters
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="flex flex-wrap items-end gap-5 shrink-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <label className="flex flex-col gap-1 text-sm">
            Payment method
            <select value={filters.method} onChange={setFilter("method")} className={inputClass}>
              <option value="">All methods</option>
              {METHODS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            From date
            <input type="date" value={filters.from} max={filters.to || undefined} onChange={setFilter("from")} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            To date
            <input type="date" value={filters.to} min={filters.from || undefined} onChange={setFilter("to")} className={inputClass} />
          </label>
          <button type="button" onClick={() => setFilters(emptyFilters)} className={inputClass}>
            Clear filters
          </button>
        </div>
      )}

      {/* Table card lives inside PaymentsTable */}
      <PaymentsTable rows={rows} />
    </main>
  );
}