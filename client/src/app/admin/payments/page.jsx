
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CreditCard, Wallet, Clock, CircleCheck, CircleX,
  Search, Eye, ChevronLeft, ChevronRight, RefreshCw,
  X, Receipt, TrendingUp, CalendarDays
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 6;

const money = (value) =>
  `৳${Number(value || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const dateFormat = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-BD", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [method, setMethod] = useState("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = (message, type = "success") => {
    setToast({ message, type });
    window.clearTimeout(window.__paymentToast);
    window.__paymentToast = window.setTimeout(
      () => setToast(null), 3500
    );
  };

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("homebite-token");

      if (!token) {
        notify("Please login again", "error");
        return;
      }

      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
        search,
        status,
        method,
      });

      const response = await fetch(
        `${API_URL}/api/admin/payments?${params}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load payments");
      }

      setPayments(data.payments || []);
      setSummary(data.summary || {});
      setTotalPages(Math.max(1, data.pagination?.totalPages || 1));
    } catch (error) {
      notify(error.message || "Failed to load payments", "error");
    } finally {
      setLoading(false);
    }
  }, [page, search, status, method]);

  useEffect(() => {
    const timer = setTimeout(fetchPayments, 300);
    return () => clearTimeout(timer);
  }, [fetchPayments]);

  useEffect(() => {
    const elements = document.querySelectorAll(".payment-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("payment-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [loading, payments]);

  const openDetails = async (payment) => {
    try {
      const token = localStorage.getItem("homebite-token");
      const response = await fetch(
        `${API_URL}/api/admin/payments/${payment.order_id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }
      );
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load details");
      }

      setSelected(data.payment);
    } catch (error) {
      notify(error.message, "error");
    }
  };

  const stats = [
    {
      title: "Total Payments",
      value: Number(summary.total_payments || 0).toLocaleString("en-BD"),
      icon: CreditCard,
      color: "#8B5A43",
      bg: "#F5E8E1",
    },
    {
      title: "Successful Payments",
      value: Number(summary.successful_payments || 0).toLocaleString("en-BD"),
      icon: CircleCheck,
      color: "#34835D",
      bg: "#E7F4EB",
    },
    {
      title: "Pending Payments",
      value: Number(summary.pending_payments || 0).toLocaleString("en-BD"),
      icon: Clock,
      color: "#B78332",
      bg: "#FBF1DE",
    },
    {
      title: "Total Revenue",
      value: money(summary.total_revenue),
      icon: TrendingUp,
      color: "#9B6841",
      bg: "#F6EBDD",
    },
  ];

  const statusStyle = (value) => {
    if (value === "Paid") return "bg-green-50 text-green-700";
    if (value === "Failed") return "bg-red-50 text-red-700";
    return "bg-amber-50 text-amber-700";
  };

  return (
    <main className="min-h-screen bg-[#FFF8F3] px-4 py-7 sm:px-6 lg:pl-[290px] lg:pr-8">
      <style jsx global>{`
        .payment-reveal {
          opacity: 0;
          transform: translateY(22px);
          transition: opacity .65s ease, transform .65s ease;
        }
        .payment-reveal.payment-visible {
          opacity: 1;
          transform: translateY(0);
        }
        .payment-modal {
          animation: paymentModal .25s ease-out;
        }
        @keyframes paymentModal {
          from { opacity: 0; transform: translateY(12px) scale(.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>

      {/* Hero */}
      <section className="payment-reveal relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-[#32120A] via-[#542416] to-[#8C5133] p-7 text-white shadow-xl sm:p-10">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-40 h-48 w-48 rounded-full bg-[#D7A76D]/10 blur-2xl" />

        <div className="relative z-10 max-w-2xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[.25em] text-[#E9C49B]">
            HomeBite Administration
          </p>
          <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
            Payments & Transactions
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#F2DDD0]">
            Monitor customer payments, track transaction statuses and review
            your store's payment activity.
          </p>
          <button
            onClick={fetchPayments}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold transition hover:bg-white/20"
          >
            <RefreshCw size={16} /> Refresh Payments
          </button>
        </div>
      </section>

      {/* Summary */}
      <section className="payment-reveal mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="group rounded-2xl border border-[#F0E3DC] bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#927B70]">
                    {item.title}
                  </p>
                  <h2 className="mt-3 text-2xl font-extrabold text-[#2C0E05]">
                    {item.value}
                  </h2>
                </div>
                <div
                  className="rounded-2xl p-3 transition group-hover:scale-110"
                  style={{ background: item.bg, color: item.color }}
                >
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Transactions */}
      <section className="payment-reveal overflow-hidden rounded-3xl border border-[#F0E3DC] bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[#F1E6E0] p-5 sm:p-6">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#2C0E05]">
              Transaction History
            </h2>
            <p className="mt-1 text-sm text-[#9B8175]">
              Search and manage your payment records.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative md:col-span-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A58C80]"
              />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search order, customer, email..."
                className="w-full rounded-xl border border-[#EADBD3] bg-[#FFFCFA] py-3 pl-10 pr-3 text-sm text-[#2C0E05] outline-none transition focus:border-[#B08A55] focus:ring-2 focus:ring-[#B08A55]/15"
              />
            </div>

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="cursor-pointer rounded-xl border border-[#EADBD3] bg-[#FFFCFA] px-3 py-3 text-sm text-[#56382C] outline-none focus:border-[#B08A55]"
            >
              <option value="All">All Payment Status</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>

            <select
              value={method}
              onChange={(e) => {
                setMethod(e.target.value);
                setPage(1);
              }}
              className="cursor-pointer rounded-xl border border-[#EADBD3] bg-[#FFFCFA] px-3 py-3 text-sm text-[#56382C] outline-none focus:border-[#B08A55]"
            >
              <option value="All">All Payment Methods</option>
              <option value="Card">Card</option>
              <option value="Cash on Delivery">Cash on Delivery</option>
              <option value="bKash">bKash</option>
              <option value="Nagad">Nagad</option>
              <option value="Rocket">Rocket</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#FBF4EF] text-xs uppercase tracking-wider text-[#896F62]">
              <tr>
                <th className="px-5 py-4">Order ID</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Payment Method</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EAE5]">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-5 py-5">
                        <div className="h-4 w-20 animate-pulse rounded bg-[#F1E7E1]" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-16 text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F7EAE3] text-[#9A6D57]">
                      <Receipt size={27} />
                    </div>
                    <p className="font-semibold text-[#593B2E]">
                      No transactions found
                    </p>
                    <p className="mt-1 text-sm text-[#A58D81]">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr
                    key={payment.order_id}
                    className="transition hover:bg-[#FFFAF7]"
                  >
                    <td className="px-5 py-4 font-bold text-[#6B3824]">
                      #{payment.order_id}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#3D241A]">
                        {payment.customer_name || "Customer"}
                      </p>
                      <p className="mt-1 text-xs text-[#A18A7E]">
                        {payment.customer_email || payment.phone || "—"}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-bold text-[#2C0E05]">
                      {money(payment.total_amount)}
                    </td>
                    <td className="px-5 py-4 text-sm text-[#70594D]">
                      {payment.payment_method}
                    </td>
                    <td className="px-5 py-4 text-sm text-[#806B60]">
                      {dateFormat(payment.created_at)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle(payment.payment_status)}`}>
                        {payment.payment_status || "Pending"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => openDetails(payment)}
                        title="View payment details"
                        className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#F5E9E2] p-2.5 text-[#75452F] transition hover:bg-[#EBD5C8]"
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#F1E6E0] px-5 py-4 sm:flex-row">
          <p className="text-sm text-[#947C70]">
            Page <strong className="text-[#4B2B1E]">{page}</strong> of{" "}
            <strong className="text-[#4B2B1E]">{totalPages}</strong>
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="flex cursor-pointer items-center gap-1 rounded-xl border border-[#EADBD3] px-3 py-2 text-sm font-semibold text-[#674331] transition hover:bg-[#F8EEE8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} /> Previous
            </button>
            <span className="rounded-xl bg-[#542416] px-4 py-2 text-sm font-bold text-white">
              {page}
            </span>
            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="flex cursor-pointer items-center gap-1 rounded-xl border border-[#EADBD3] px-3 py-2 text-sm font-semibold text-[#674331] transition hover:bg-[#F8EEE8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* Details Modal */}
      {selected && (
        <div
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1C0B06]/60 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="payment-modal max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#FFF8F3] shadow-2xl"
          >
            <div className="flex items-center justify-between bg-gradient-to-r from-[#32120A] to-[#8C5133] p-6 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#E9C49B]">
                  Payment Information
                </p>
                <h3 className="mt-1 font-serif text-2xl font-bold">
                  Order #{selected.order_id}
                </h3>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="cursor-pointer rounded-xl bg-white/10 p-2 hover:bg-white/20"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div className="rounded-2xl bg-white p-5 text-center shadow-sm">
                <p className="text-sm text-[#927B70]">Payment Amount</p>
                <p className="mt-2 text-3xl font-extrabold text-[#542416]">
                  {money(selected.total_amount)}
                </p>
                <span className={`mt-3 inline-block rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle(selected.payment_status)}`}>
                  {selected.payment_status}
                </span>
              </div>

              {[
                ["Customer", selected.customer_name],
                ["Email", selected.customer_email],
                ["Phone", selected.phone],
                ["Payment Method", selected.payment_method],
                ["Delivery Fee", money(selected.delivery_fee)],
                ["Order Status", selected.order_status],
                ["Transaction Date", dateFormat(selected.created_at)],
                ["Delivery Address", selected.delivery_address],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-col justify-between gap-1 border-b border-[#EDE0D8] pb-3 sm:flex-row"
                >
                  <span className="text-sm text-[#927B70]">{label}</span>
                  <span className="max-w-[65%] break-words text-right text-sm font-semibold text-[#4A2B1E]">
                    {value || "—"}
                  </span>
                </div>
              ))}

              <p className="rounded-xl bg-[#F6EAE2] p-3 text-xs leading-5 text-[#815D4A]">
                Stripe transaction and Payment Intent IDs are not yet stored
                in the current database. Refund functionality will be enabled
                after secure Stripe payment tracking is added.
              </p>

              <button
                onClick={() => setSelected(null)}
                className="w-full cursor-pointer rounded-xl bg-[#542416] py-3 font-bold text-white transition hover:bg-[#713A27]"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed right-4 top-5 z-[200] flex max-w-sm items-center gap-3 rounded-2xl border border-[#EADBD3] bg-white px-5 py-4 shadow-xl">
          {toast.type === "success" ? (
            <CircleCheck className="shrink-0 text-green-600" size={21} />
          ) : (
            <CircleX className="shrink-0 text-red-600" size={21} />
          )}
          <p className="flex-1 text-sm font-semibold text-[#42271B]">
            {toast.message}
          </p>
          <button
            onClick={() => setToast(null)}
            className="cursor-pointer text-[#987D70] hover:text-[#2C0E05]"
          >
            <X size={17} />
          </button>
        </div>
      )}
    </main>
  );
}
