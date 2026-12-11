import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  MoreHorizontal, Search, Edit, Send, Printer, ChevronDown, FileText,
  PackagePlus, Factory, Package, Truck, Receipt, PackageCheck, HandCoins, X, ZoomIn, ZoomOut,
} from "lucide-react";
import { payments, SalesTabs, StatusBadge, formatDate, formatAmount } from "./PaymentsTable";

// Dummy details taken from the design. Only PAY-000268 has them;
// other payments show "—" until real API data is connected.
const demoDetails = {
  "PAY-000268": {
    customerId: "CUS-101",
    gstin: "33ABCDE1234F1Z5 (demo; unverified)",
    contact: "Arjun Raman",
    email: "accounts@northstar.example",
    phone: "+91 00000 00000 (demo placeholder)",
    orderNumber: "SO-000825",
    orderDate: "25/11/2026",
    orderStatus: "Delivered",
    deliveryDate: "28/11/2026 (demo)",
    terms: "Net 30 — Payment due within 30 days of invoice date",
    billing: ["Northstar Packaging Pvt. Ltd.", "No. 42, Industrial Estate,", "Guindy, Chennai,", "Tamil Nadu – 600032, India"],
    shipping: ["Northstar Packaging Pvt. Ltd.", "Plot No. 18, SIPCOT Industrial Park,", "Sriperumbudur, Kanchipuram,", "Tamil Nadu – 602105, India"],
    reference: "DEMO-TXN-902681",
    bank: "HDFC Bank – Current Account",
    time: "11:35 AM",
    recordedBy: "Administrator",
    settlementDate: "28/11/2026",
    invoiceDate: "27/11/2026",
    dueDate: "27/12/2026",
    invoiceStatus: "Paid",
    invoiceAmount: 14160,
    totalPaid: 14160,
    applied: 14160,
  },
};

const steps = [
  { name: "Quote", icon: PackagePlus },
  { name: "Sales Order", icon: FileText },
  { name: "Production", icon: Factory },
  { name: "Package", icon: Package },
  { name: "Ship", icon: Truck },
  { name: "Invoice", icon: Receipt },
  { name: "Delivered", icon: PackageCheck },
  { name: "Payment", icon: HandCoins },
];

const gradient = "bg-gradient-to-r from-[#ff7a59] via-[#d54a88] to-[#402de8]";
const gradientText = `${gradient} bg-clip-text text-transparent inline-block w-fit`;
const iconButton =
  "w-8 h-8 bg-gray-50 hover:bg-gray-100 border border-gray-100 rounded-full flex items-center justify-center text-gray-600 transition-colors shadow-sm";
const zoomButton = "p-2 text-gray-600 hover:bg-white rounded-full transition-colors";

const money = (n) => (n === undefined ? "—" : `₹${formatAmount(n)}`);

// When printing, hide the app and show only the receipt sheet.
const PRINT_CSS = `
@media print {
  @page { size: A4; margin: 10mm; }
  html, body { background: #fff !important; }
  body > *:not(#payment-print-portal) { display: none !important; }
  #payment-print-portal .no-print { display: none !important; }
  #payment-print-portal .print-overlay { position: static !important; overflow: visible !important; background: transparent !important; padding: 0 !important; }
  #payment-print-portal .print-sheet { zoom: 1 !important; box-shadow: none !important; border: none !important; max-width: none !important; margin: 0 !important; padding: 0 !important; }
}
`;

function Card({ title, children }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-sm flex flex-col">
      <div className="px-4 py-3 border-b border-gray-50">
        <h3 className={`text-[15px] font-bold tracking-wide ${gradientText}`}>{title}</h3>
      </div>
      <div className="p-4 flex-1">{children}</div>
    </div>
  );
}

function Rows({ rows, labelWidth = "w-36" }) {
  return (
    <div className="space-y-1.5">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-start">
          <span className={`text-[12px] font-medium text-gray-400 shrink-0 ${labelWidth}`}>{label}</span>
          <span className="text-[12px] font-bold text-gray-900 flex-1 break-words min-w-0">{value || "—"}</span>
        </div>
      ))}
    </div>
  );
}

function Tiles({ items }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
      {items.map(([label, value]) => (
        <div key={label} className="bg-[#f8f9fc] p-3.5 rounded-2xl">
          <div className="text-[12px] text-gray-500 font-normal mb-1">{label}</div>
          <div className="text-[14px] font-semibold text-gray-900 break-words">{value || "—"}</div>
        </div>
      ))}
    </div>
  );
}

export default function PaymentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [zoom, setZoom] = useState(100);

  // Close the print preview with Escape
  useEffect(() => {
    if (!isPrintOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setIsPrintOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isPrintOpen]);

  const payment = payments.find((p) => p.id === id);
  if (!payment) {
    return (
      <div className="p-8 text-center text-gray-500 font-medium">
        Payment not found. <Link to="/sales/payments" className="text-blue-600">Back to payments</Link>
      </div>
    );
  }

  const d = demoDetails[payment.id] || {};
  const query = search.trim().toLowerCase();
  const list = payments.filter((p) =>
    [p.id, p.customerName, p.invoiceNumber].some((v) => v.toLowerCase().includes(query))
  );
  const outstanding = d.invoiceAmount === undefined ? undefined : d.invoiceAmount - d.totalPaid;
  const unallocated = d.applied === undefined ? undefined : payment.amount - d.applied;
  const completed = payment.status === "Completed";

  const handlePrint = () => {
    const previousTitle = document.title;
    document.title = payment.id;
    window.print();
    document.title = previousTitle;
  };

  return (
    <main className="flex-1 overflow-y-hidden bg-[#f8f9fb] flex flex-col relative p-1.5 gap-1.5">
      <SalesTabs />

      <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-1.5">
        {/* Stepper */}
        <div className="bg-white px-6 py-2 rounded-xl shadow-sm flex-shrink-0">
          <h2 className={`text-xl font-bold tracking-tight mb-1 ${gradientText}`}>Payment</h2>
          <div className="flex items-start w-full min-w-[700px] overflow-x-auto hide-scrollbar px-2">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const active = index === steps.length - 1;
              const beforeActive = index === steps.length - 2;
              return (
                <React.Fragment key={step.name}>
                  <div className="flex flex-col items-center shrink-0 w-[90px]">
                    <div
                      className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center mb-1 text-white ${
                        active ? "bg-gradient-to-br from-[#ff7a59] via-[#d54a88] to-[#402de8] shadow-md" : "bg-green-400"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" strokeWidth={active ? 2.5 : 2} />
                    </div>
                    <span className={`text-[10px] text-center font-semibold ${active ? "text-gray-900" : "text-green-600"}`}>
                      {step.name}
                    </span>
                  </div>
                  {!active && (
                    <div className="flex-1 flex items-start pt-[15px] -mx-[25px]">
                      <div className={`h-[2px] w-full ${beforeActive ? "bg-gradient-to-r from-green-400 to-[#d54a88]" : "bg-green-400"}`} />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <div className="flex-1 flex gap-1.5 overflow-hidden min-h-0">
          {/* Left list */}
          <div className="w-[270px] bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col flex-shrink-0 overflow-hidden">
            <div className="p-5 border-b border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <button type="button" onClick={() => navigate("/sales/payments")} className="flex items-center space-x-1">
                  <h3 className={`text-[15px] font-bold tracking-tight ${gradientText}`}>All Payments</h3>
                  <ChevronDown className="w-5 h-5 text-[#8b5cf6]" />
                </button>
                <div className="flex items-center space-x-2">
                  <button type="button" title="More" className="w-7 h-7 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-full flex items-center justify-center transition-colors">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <Search className="w-3.5 h-3.5 text-gray-400" />
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search payment, customer or invoice..."
                  className="w-full bg-[#f4f6f8] border-none rounded-md pl-9 pr-3 py-2.5 text-[12px] font-medium text-gray-600 focus:outline-none focus:ring-1 focus:ring-gray-200 placeholder-gray-400"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              {list.map((p) => (
                <div
                  key={p.id}
                  onClick={() => navigate(`/sales/payments/${p.id}`)}
                  className={`rounded-2xl px-3 py-2 cursor-pointer transition-all shadow-sm mb-2.5 border ${
                    p.id === payment.id
                      ? "bg-gradient-to-br from-[#ffede1] via-[#fae8f8] to-[#efdfff] border-transparent hover:shadow-md"
                      : "bg-white border-gray-100 hover:shadow-md hover:bg-gradient-to-br hover:from-[#ffede1] hover:via-[#fae8f8] hover:to-[#efdfff]"
                  }`}
                >
                  <div className="flex justify-between items-center mb-0.5">
                    <span className="text-[12px] font-medium text-[#374151]">{p.id}</span>
                    <span className="text-[9px] text-gray-400 font-medium tracking-wide">{formatDate(p.paymentDate)}</span>
                  </div>
                  <h3 className="text-[11px] font-bold text-[#111827] mb-1 uppercase leading-snug truncate">{p.customerName}</h3>
                  <div className="text-right">
                    <span className="text-[14px] font-bold text-[#111827]">₹{formatAmount(p.amount)}</span>
                  </div>
                </div>
              ))}
              {list.length === 0 && <p className="text-center text-[12px] text-gray-400 py-6">No payments found.</p>}
            </div>
          </div>

          {/* Right side */}
          <div className="flex-1 flex flex-col gap-1.5 overflow-hidden min-h-0 min-w-0">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-6 py-2.5 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center space-x-3">
                <h2 className={`text-xl font-bold tracking-tight ${gradientText}`}>{payment.id}</h2>
                <StatusBadge status={payment.status} />
              </div>
              <div className="flex items-center space-x-2">
                <button type="button" title="Edit" className={iconButton}><Edit className="w-3.5 h-3.5" /></button>
                <button type="button" title="Send" className={iconButton}><Send className="w-3.5 h-3.5" /></button>
                <button type="button" title="Print / view receipt" onClick={() => setIsPrintOpen(true)} className={iconButton}>
                  <Printer className="w-3.5 h-3.5" />
                </button>
                <button type="button" title="More" className={iconButton}><MoreHorizontal className="w-3.5 h-3.5" /></button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar pb-2 pr-1">
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 min-h-full space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  <Card title="Customer Profile">
                    <div className="flex items-center mb-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#ff7a59] via-[#d54a88] to-[#402de8] text-white flex items-center justify-center text-sm font-bold shadow-sm mr-3 flex-shrink-0">
                        {payment.customerName.charAt(0)}
                      </div>
                      <div>
                        <h4 className="text-[13px] font-bold text-gray-900">{payment.customerName}</h4>
                        <p className="text-[11px] font-semibold text-gray-400">{d.customerId || "—"}</p>
                      </div>
                    </div>
                    <Rows labelWidth="w-32" rows={[["GSTIN", d.gstin], ["Point Of Contact", d.contact], ["Email", d.email], ["Phone No", d.phone]]} />
                  </Card>

                  <Card title="Details">
                    <Rows
                      rows={[
                        ["Payment ID", payment.id],
                        ["Sales Order Number", d.orderNumber],
                        ["Order Date", d.orderDate],
                        ["Order Status", d.orderStatus],
                        ["Delivery Date", d.deliveryDate],
                        ["Payment Terms", d.terms],
                      ]}
                    />
                  </Card>
                </div>

                <div className="bg-white border border-gray-100 rounded-xl shadow-sm flex flex-col md:flex-row">
                  {[["Billing Address", d.billing], ["Shipping Address", d.shipping]].map(([title, lines], i) => (
                    <React.Fragment key={title}>
                      {i > 0 && <div className="hidden md:block w-px bg-gray-100 my-3" />}
                      <div className="flex-1 px-4 py-3">
                        <h3 className="text-[14px] font-bold text-gray-500 mb-2">{title}</h3>
                        <div className="text-[12px] text-gray-900 font-medium leading-relaxed">{lines ? lines.join(" ") : "—"}</div>
                      </div>
                    </React.Fragment>
                  ))}
                </div>

                <Card title="Payment Details">
                  <Tiles
                    items={[
                      ["Payment Method", payment.method],
                      ["Transaction Reference", d.reference],
                      ["Payment Date", formatDate(payment.paymentDate)],
                      ["Bank / Account", d.bank],
                      ["Currency", "INR"],
                      ["Payment Time", d.time],
                      ["Recorded By", d.recordedBy],
                      ["Settlement Date", d.settlementDate],
                    ]}
                  />
                </Card>

                <Card title="Invoice Information">
                  <Tiles
                    items={[
                      ["Invoice Number", payment.invoiceNumber],
                      ["Invoice Date", d.invoiceDate],
                      ["Due Date", d.dueDate],
                      ["Invoice Status", d.invoiceStatus],
                    ]}
                  />
                </Card>

                <Card title="Payment Allocation">
                  <div className="ml-auto w-72 max-w-full">
                    {[
                      ["Original Invoice Amount", d.invoiceAmount],
                      ["Total Paid Against Invoice", d.totalPaid],
                      ["Invoice Outstanding Balance", outstanding],
                      ["Applied to This Invoice", d.applied],
                      ["Unallocated Amount", unallocated],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between items-center py-1.5">
                        <span className="text-[11px] text-gray-500 font-medium">{label} :</span>
                        <span className="text-[11px] text-gray-900 font-bold">{money(value)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between items-center py-3 border-t border-dashed border-gray-200">
                      <span className="text-[13px] font-bold text-[#ff7a59]">{completed ? "Payment Received" : "Payment Amount"}</span>
                      <span className={`text-[16px] font-bold ${gradientText}`}>₹{formatAmount(payment.amount)}</span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print / receipt preview */}
      {isPrintOpen &&
        createPortal(
          <div id="payment-print-portal">
            <style>{PRINT_CSS}</style>
            <div className="print-overlay fixed inset-0 z-[100] bg-black/50 overflow-y-auto p-6">
              <div className="no-print w-full max-w-[850px] mx-auto mb-3 flex items-center justify-between">
                <span className="text-white text-sm font-semibold">{payment.id}</span>
                <div className="flex items-center gap-2">
                  <div className="flex items-center bg-[#eef2f6] rounded-full px-2 py-1">
                    <button type="button" title="Zoom out" onClick={() => setZoom((z) => Math.max(50, z - 10))} className={zoomButton}>
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="px-2 text-xs font-semibold text-gray-600 w-12 text-center">{zoom}%</span>
                    <button type="button" title="Zoom in" onClick={() => setZoom((z) => Math.min(150, z + 10))} className={zoomButton}>
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </div>
                  <button type="button" onClick={handlePrint} className={`flex items-center px-4 py-2 ${gradient} text-white rounded-full text-xs font-bold`}>
                    <Printer className="w-3.5 h-3.5 mr-1.5" /> Print / Save as PDF
                  </button>
                  <button type="button" title="Close" onClick={() => setIsPrintOpen(false)} className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-gray-700">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="print-sheet w-full max-w-[850px] mx-auto bg-white rounded-xl shadow-lg p-12 mb-8" style={{ zoom: zoom / 100 }}>
                <div className="flex justify-between border-b border-gray-100 pb-6 mb-6">
                  <h1 className="text-xl font-bold text-[#1e293b]">CORRNEX</h1>
                  <div className="text-right">
                    <h2 className="text-[11px] font-bold tracking-wider text-[#1e293b]">PAYMENT RECEIPT</h2>
                    <p className="text-2xl font-bold text-[#3b82f6]">{payment.id}</p>
                  </div>
                </div>
                <Rows
                  labelWidth="w-48"
                  rows={[
                    ["Customer", payment.customerName],
                    ["Invoice Number", payment.invoiceNumber],
                    ["Payment Date", formatDate(payment.paymentDate)],
                    ["Payment Method", payment.method],
                    ["Transaction Reference", d.reference],
                    ["Status", payment.status],
                    ["Amount", money(payment.amount)],
                  ]}
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </main>
  );
}