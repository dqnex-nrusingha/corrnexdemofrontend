import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SlidersHorizontal, GripVertical } from "lucide-react";

// ---------- Dummy data (replace with API data later) ----------
const row = (no, customerName, inv, day, method, amount, status) => ({
  id: `PAY-000${no}`,
  customerName,
  invoiceNumber: `INV-000${inv}`,
  paymentDate: `2026-11-${day}`,
  method,
  amount,
  status,
});

export const payments = [
  row(268, "Northstar Packaging", 612, 28, "Bank Transfer", 14160, "Completed"),
  row(267, "Aster Manufacturing", 611, 27, "UPI", 16520, "Completed"),
  row(266, "Crestline Components", 610, 26, "Cheque", 18880, "Pending"),
  row(265, "Rivermoor Industries", 609, 25, "Bank Transfer", 21240, "Failed"),
  row(264, "Atlas Paperworks", 608, 24, "UPI", 23600, "Completed"),
  row(263, "Oakfield Foods", 607, 23, "Cheque", 25960, "Reversed"),
  row(262, "Willow Retail", 606, 22, "Bank Transfer", 28320, "Completed"),
  row(261, "Summit Logistics", 605, 21, "UPI", 30680, "Completed"),
  row(260, "Meridian Supplies", 604, 20, "Cheque", 33040, "Pending"),
  row(259, "Bluehaven Textiles", 603, 19, "Bank Transfer", 35400, "Failed"),
];

export const STATUSES = ["Completed", "Pending", "Failed", "Reversed"];
export const METHODS = ["Bank Transfer", "UPI", "Cheque"];

export const formatDate = (iso) => (iso ? iso.split("-").reverse().join("/") : "—");
export const formatAmount = (n) =>
  Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const statusStyles = {
  Completed: "bg-green-100 text-green-700",
  Pending: "bg-orange-100 text-orange-700",
  Failed: "bg-red-100 text-red-600",
  Reversed: "bg-red-100 text-red-700",
};

export function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[status]}`}>
      {status}
    </span>
  );
}

// Sales sub-navigation, same style as the Invoices page
export function SalesTabs() {
  const navigate = useNavigate();
  const tabs = [
    { name: "Quotes", path: "/sales/quotes" },
    { name: "Sales Orders", path: "/sales/orders" },
    { name: "Invoices", path: "/sales/invoices" },
    { name: "Payments", path: "/sales/payments" },
  ];
  return (
    <div className="shrink-0 rounded-xl border border-gray-200 bg-white px-8 shadow-sm print:hidden">
      <nav className="flex space-x-1">
        {tabs.map((tab) => (
          <button
            key={tab.name}
            type="button"
            onClick={() => navigate(tab.path)}
            className={`whitespace-nowrap border-b-2 px-4 py-2 text-[13px] transition-colors ${
              tab.name === "Payments"
                ? "border-black font-bold text-black"
                : "border-transparent font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700"
            }`}
          >
            {tab.name}
          </button>
        ))}
      </nav>
    </div>
  );
}

// Columns that can be shown or hidden from "Manage columns"
const optionalColumns = [
  { key: "invoiceNumber", label: "Invoice Number" },
  { key: "paymentDate", label: "Payment Date", render: (p) => formatDate(p.paymentDate) },
  { key: "method", label: "Payment Method" },
  { key: "amount", label: "Amount (₹)", render: (p) => `₹${formatAmount(p.amount)}` },
  { key: "status", label: "Status", render: (p) => <StatusBadge status={p.status} /> },
];

const STORAGE_KEY = "paymentTableColumns";
const DEFAULT_COLUMNS = optionalColumns.map((c) => ({ key: c.key, visible: true }));

const loadColumns = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (
      Array.isArray(saved) &&
      saved.length === optionalColumns.length &&
      optionalColumns.every((c) => saved.some((s) => s.key === c.key))
    ) {
      return saved;
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_COLUMNS;
};

const columnOf = (key) => optionalColumns.find((c) => c.key === key);
const checkboxClass = "h-3.5 w-3.5 cursor-pointer rounded border-gray-300";

export default function PaymentsTable({ rows }) {
  const navigate = useNavigate();
  const btnRef = useRef(null);
  const [saved, setSaved] = useState(loadColumns);
  const [draft, setDraft] = useState(saved);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const [dragIndex, setDragIndex] = useState(null);
  const [selected, setSelected] = useState([]);

  const [page, setPage] = useState(1);
  const limit = 10;

  // Filter/search change: back to page 1
  useEffect(() => {
    setPage(1);
  }, [rows.length]);

  const columns = saved.filter((c) => c.visible).map((c) => columnOf(c.key));

  const totalRecords = rows.length;
  const totalPages = Math.ceil(totalRecords / limit);
  const startIndex = (page - 1) * limit;
  const paginated = rows.slice(startIndex, startIndex + limit);

  const pageIds = paginated.map((p) => p.id);
  const allSelected = pageIds.length > 0 && pageIds.every((id) => selected.includes(id));
  const toggleSelectAll = () =>
    setSelected((prev) =>
      allSelected ? prev.filter((id) => !pageIds.includes(id)) : [...new Set([...prev, ...pageIds])]
    );

  const fill = paginated.length >= limit;

  const toggle = (list, value) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const openPanel = () => {
    const rect = btnRef.current.getBoundingClientRect();
    setPos({ top: rect.bottom + 8, left: rect.left });
    setDraft(saved);
    setOpen(true);
  };

  const toggleDraft = (key) =>
    setDraft((prev) => prev.map((c) => (c.key === key ? { ...c, visible: !c.visible } : c)));

  const handleDrop = (dropIndex) => {
    if (dragIndex === null || dragIndex === dropIndex) return;
    setDraft((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(dropIndex, 0, moved);
      return next;
    });
    setDragIndex(null);
  };

  const handleSave = () => {
    setSaved(draft);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    setOpen(false);
  };

  return (
    <div className={`flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm ${fill ? "min-h-0 flex-1" : ""}`}>
      <div className={`w-full overflow-x-auto ${fill ? "min-h-0 flex-1 overflow-y-auto" : ""}`}>
        <table className="w-full whitespace-nowrap text-left text-[13px]">
          <thead className="sticky top-0 z-10">
            <tr className="border-b border-gray-200 bg-[#f4f6f8] text-sm">
              <th className="w-24 py-3 pl-4 pr-3 font-bold text-[#6b778c]">
                <div className="flex items-center gap-4">
                  <button ref={btnRef} type="button" aria-label="Manage columns" title="Manage columns" onClick={openPanel} className="text-gray-400 hover:text-gray-700">
                    <SlidersHorizontal size={16} />
                  </button>
                  <input
                    type="checkbox"
                    aria-label="Select all"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                  />
                </div>
              </th>
              <th className="px-3 py-3 font-bold text-[#6b778c]">Payment ID</th>
              <th className="px-3 py-3 font-bold text-[#6b778c]">Customer Name</th>
              {columns.map((c) => (
                <th key={c.key} className="px-3 py-3 font-bold text-[#6b778c]">{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.map((p) => (
              <tr
                key={p.id}
                onClick={() => navigate(`/sales/payments/${p.id}`)}
                className="cursor-pointer border-t border-gray-100 hover:bg-gray-50"
              >
                <td className="px-5 py-2" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    aria-label={`Select ${p.id}`}
                    className="ml-8"
                    checked={selected.includes(p.id)}
                    onChange={() => setSelected(toggle(selected, p.id))}
                  />
                </td>
                <td className="px-3 py-3">
                  <Link to={`/sales/payments/${p.id}`} className="font-medium text-blue-600">{p.id}</Link>
                </td>
                <td className="px-3 py-3 font-medium text-[#1a233a]">{p.customerName}</td>
                {columns.map((c) => (
                  <td key={c.key} className="px-3 py-3 font-medium text-[#1a233a]">{c.render ? c.render(p) : p[c.key]}</td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 3} className="py-10 text-center text-gray-400">
                  No payments found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-gray-200 bg-white px-6 py-3 text-xs text-gray-500">
        <span>
          Showing {paginated.length} of {totalRecords} payment(s)
        </span>

        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => page > 1 && setPage((p) => p - 1)}
              disabled={page === 1}
              className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <span className="whitespace-nowrap">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => page < totalPages && setPage((p) => p + 1)}
              disabled={page >= totalPages}
              className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Manage Column popover */}
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="fixed z-50 w-[250px] rounded-xl border border-gray-100 bg-white p-3 shadow-xl"
            style={{ top: pos.top, left: pos.left }}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[14px] font-medium text-[#1a233a]">Manage Column</span>
              <button
                type="button"
                onClick={() => setDraft(DEFAULT_COLUMNS)}
                className="bg-gradient-to-r from-[#ff7a59] to-[#402de8] bg-clip-text text-[12px] font-bold text-transparent"
              >
                Reset
              </button>
            </div>

            <div className="space-y-1.5">
              {draft.map((col, index) => (
                <div
                  key={col.key}
                  draggable
                  onDragStart={() => setDragIndex(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDrop(index)}
                  className="flex cursor-grab items-center gap-2 rounded-md bg-gradient-to-r from-[#fdf0ee] to-[#f1effd] px-2 py-1.5"
                >
                  <GripVertical className="h-3.5 w-3.5 text-gray-400" />
                  <input
                    type="checkbox"
                    checked={col.visible}
                    onChange={() => toggleDraft(col.key)}
                    className={checkboxClass}
                  />
                  <span className="text-[12px] text-[#1a233a]">{columnOf(col.key).label}</span>
                </div>
              ))}
            </div>

            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md border border-gray-200 px-4 py-1 text-[12px] text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="rounded-md bg-gradient-to-r from-[#ff7a59] via-[#d54a88] to-[#402de8] px-5 py-1 text-[12px] font-bold text-white"
              >
                Save
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}