
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiUsers, FiUserPlus, FiShield, FiShoppingBag, FiSearch,
  FiRefreshCw, FiEye, FiX, FiMail, FiPhone, FiCalendar,
  FiMapPin, FiChevronLeft, FiChevronRight, FiLock, FiUnlock,
  FiAlertCircle, FiCheckCircle, FiLoader
} from "react-icons/fi";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const PAGE_SIZE_OPTIONS = [5, 10, 20];

const money = (value) =>
  `৳${Number(value || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;

const dateText = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-BD", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const initials = (name = "") =>
  name.trim().split(/\s+/).slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "C";

const avatarColors = [
  "bg-[#FCE7D9] text-[#A6532D]",
  "bg-[#E5E9FF] text-[#555DB0]",
  "bg-[#DFF2E6] text-[#32764D]",
  "bg-[#F8E5F0] text-[#A44F7C]",
  "bg-[#F8EFCF] text-[#987322]",
  "bg-[#E1EFF5] text-[#39738C]",
];

function StatCard({ title, value, note, icon: Icon, tone, loading, delay = 0 }) {
  return (
    <article
      className={`group relative isolate overflow-hidden rounded-[22px] border border-white/80 p-5 shadow-[0_8px_30px_rgba(75,39,22,.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(75,39,22,.12)] ${tone}`}
      style={{ animation: `customerRise .55s ease ${delay}s both` }}
    >
      <div className="pointer-events-none absolute -right-8 -top-9 h-32 w-32 rounded-full bg-white/40 transition-transform duration-500 group-hover:scale-125" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-bold tracking-wide text-[#6F5B51]/80">
            {title}
          </p>

          {loading ? (
            <div className="mt-3 h-9 w-20 animate-pulse rounded-lg bg-white/70" />
          ) : (
            <p className="mt-2 text-3xl font-black tracking-tight text-[#35170D]">
              {Number(value || 0).toLocaleString("en-BD")}
            </p>
          )}

          <p className="mt-2 text-[11px] font-medium text-[#765F54]/80">
            {note}
          </p>
        </div>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/70 bg-white/65 text-[#6D3B25] shadow-sm">
          <Icon size={22} />
        </div>
      </div>
    </article>
  );
}

function Toast({ toast, onClose }) {
  if (!toast) return null;

  const success = toast.type === "success";

  return (
    <div className="fixed right-5 top-5 z-[120] w-[calc(100%-40px)] max-w-sm">
      <div className="flex items-start gap-3 rounded-2xl border border-[#EADDD4] bg-white p-4 shadow-2xl">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          success
            ? "bg-emerald-50 text-emerald-600"
            : "bg-rose-50 text-rose-600"
        }`}>
          {success ? <FiCheckCircle size={20} /> : <FiAlertCircle size={20} />}
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-bold text-[#2C0E05]">
            {success ? "Success" : "Unable to complete"}
          </p>
          <p className="mt-1 text-sm leading-6 text-[#8D7970]">
            {toast.message}
          </p>
        </div>

        <button
          onClick={onClose}
          className="cursor-pointer rounded-lg p-1 text-gray-400 hover:bg-gray-100"
        >
          <FiX />
        </button>
      </div>
    </div>
  );
}

function CustomerModal({ customer, loading, onClose }) {
  if (!customer) return null;

  const addresses = customer.addresses || [];
  const orders = customer.orders || [];

  const blocked = customer.account_status === "blocked";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1D0B06]/65 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="customer-modal max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-[26px] border border-white/60 bg-[#FFFCF9] shadow-2xl">

        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[#F0E4DC] bg-white/95 px-5 py-4 sm:px-7">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#B08A55]">
              Customer profile
            </p>
            <h2 className="mt-1 text-xl font-black text-[#2C0E05]">
              Customer details
            </h2>
          </div>

          <button
            onClick={onClose}
            className="cursor-pointer rounded-xl bg-[#F7EDE7] p-2.5 text-[#70452F] hover:bg-[#F0DED2]"
          >
            <FiX size={19} />
          </button>
        </header>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm font-semibold text-[#8C7468]">
            <FiLoader className="animate-spin" />
            Loading customer information...
          </div>
        ) : (
          <div className="space-y-6 p-5 sm:p-7">

            <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-[#F7E5D8] via-[#F9EEE7] to-[#E9EAFB] p-5 sm:flex-row sm:items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-[20px] border-4 border-white bg-white text-xl font-black text-[#8B4E30]">
                {initials(customer.name)}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-black text-[#35170D]">
                  {customer.name}
                </h3>

                <p className="mt-1 break-all text-sm text-[#80695D]">
                  {customer.email}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white/80 px-3 py-1 text-[10px] font-extrabold uppercase text-[#8A5737]">
                    {customer.role || "customer"}
                  </span>

                  <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-extrabold uppercase ${
                    blocked
                      ? "bg-rose-100 text-rose-700"
                      : "bg-emerald-100 text-emerald-700"
                  }`}>
                    {blocked ? <FiLock /> : <FiCheckCircle />}
                    {customer.account_status || "active"}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-white/70 bg-white/65 px-4 py-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A8174]">
                  Customer ID
                </p>
                <p className="mt-1 text-lg font-black text-[#5A2D1A]">
                  #{customer.id}
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">

              <div className="rounded-2xl border border-[#F0E5DE] bg-white p-4">
                <div className="flex items-center gap-2 text-[#A36A48]">
                  <FiMail />
                  <span className="text-xs font-bold">Email address</span>
                </div>
                <p className="mt-2 break-all text-sm font-semibold text-[#4B2A1B]">
                  {customer.email || "Not provided"}
                </p>
              </div>

              <div className="rounded-2xl border border-[#F0E5DE] bg-white p-4">
                <div className="flex items-center gap-2 text-[#668C72]">
                  <FiPhone />
                  <span className="text-xs font-bold">Phone number</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-[#4B2A1B]">
                  {customer.phone || "Not provided"}
                </p>
              </div>

              <div className="rounded-2xl border border-[#F0E5DE] bg-white p-4">
                <div className="flex items-center gap-2 text-[#8871B1]">
                  <FiCalendar />
                  <span className="text-xs font-bold">Joined HomeBite</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-[#4B2A1B]">
                  {dateText(customer.created_at)}
                </p>
              </div>

              <div className="rounded-2xl border border-[#F0E5DE] bg-white p-4">
                <div className="flex items-center gap-2 text-[#B08A55]">
                  <FiShoppingBag />
                  <span className="text-xs font-bold">Order summary</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-[#4B2A1B]">
                  {customer.total_orders || 0} orders · {money(customer.total_spent)}
                </p>
              </div>
            </div>

            <section>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-black text-[#35170D]">Saved addresses</h3>
                <span className="rounded-full bg-[#F4E8E0] px-3 py-1 text-[10px] font-bold text-[#8B5A3C]">
                  {addresses.length} saved
                </span>
              </div>

              {addresses.length ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {addresses.map((address) => (
                    <div key={address.id} className="rounded-2xl border border-[#F0E5DE] bg-white p-4">
                      <div className="flex items-center gap-2 text-[#A36A48]">
                        <FiMapPin />
                        <span className="text-sm font-bold">
                          {address.label || "Address"}
                        </span>

                        {Number(address.is_default) === 1 && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
                            Default
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm font-semibold text-[#4B2A1B]">
                        {address.recipient_name || customer.name}
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[#8D7970]">
                        {[
                          address.address_line,
                          address.area,
                          address.city,
                          address.postal_code,
                        ].filter(Boolean).join(", ") || "Address details unavailable"}
                      </p>

                      {address.phone && (
                        <p className="mt-2 text-xs text-[#8D7970]">
                          {address.phone}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-[#F9F1EC] p-4 text-sm text-[#927D72]">
                  No saved addresses found.
                </p>
              )}
            </section>

            <section>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-black text-[#35170D]">Recent orders</h3>
                <span className="rounded-full bg-[#E9F1E9] px-3 py-1 text-[10px] font-bold text-[#4E7859]">
                  {orders.length} shown
                </span>
              </div>

              {orders.length ? (
                <div className="overflow-x-auto rounded-2xl border border-[#F0E5DE] bg-white">
                  <table className="w-full min-w-[520px] text-left text-xs">
                    <thead className="bg-[#FFF8F3] text-[10px] uppercase tracking-wider text-[#9A8174]">
                      <tr>
                        <th className="px-4 py-3">Order</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.id} className="border-t border-[#F5ECE7]">
                          <td className="px-4 py-3 font-bold text-[#8A5235]">
                            #{order.id}
                          </td>
                          <td className="px-4 py-3 text-[#78645A]">
                            {dateText(order.created_at)}
                          </td>
                          <td className="px-4 py-3 font-bold text-[#4B2A1B]">
                            {money(order.total_amount)}
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded-full bg-[#F4EDE8] px-2.5 py-1 font-bold text-[#80563F]">
                              {order.order_status || "—"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="rounded-xl bg-[#F9F1EC] p-4 text-sm text-[#927D72]">
                  No orders placed yet.
                </p>
              )}
            </section>
          </div>
        )}
      </section>
    </div>
  );
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);

  const [stats, setStats] = useState({
    totalCustomers: 0,
    newThisMonth: 0,
    totalAdmins: 0,
    customersWithOrders: 0,
    blockedCustomers: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingCustomerId, setUpdatingCustomerId] = useState(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("customer");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const [statusConfirmCustomer, setStatusConfirmCustomer] = useState(null);

  const getToken = useCallback(() => {
    return localStorage.getItem("homebite-token");
  }, []);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });

    window.clearTimeout(window.__homebiteCustomerToast);

    window.__homebiteCustomerToast = window.setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  // LOAD CUSTOMERS
  const fetchCustomers = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please login as admin first.");
      }

      const response = await fetch(`${API_URL}/api/admin/customers`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load customers.");
      }

      setCustomers(Array.isArray(data.customers) ? data.customers : []);

      setStats({
        totalCustomers: Number(data.stats?.totalCustomers || 0),
        newThisMonth: Number(data.stats?.newThisMonth || 0),
        totalAdmins: Number(data.stats?.totalAdmins || 0),
        customersWithOrders: Number(data.stats?.customersWithOrders || 0),
        blockedCustomers: Number(data.stats?.blockedCustomers || 0),
      });

    } catch (error) {
      console.error("FETCH CUSTOMERS ERROR:", error);
      showToast(error.message || "Failed to load customers.", "error");
      setCustomers([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [getToken, showToast]);

  useEffect(() => {
    fetchCustomers();

    return () => {
      window.clearTimeout(window.__homebiteCustomerToast);
    };
  }, [fetchCustomers]);

  
  // OPEN CUSTOM CONFIRMATION CARD
  const toggleCustomerStatus = (customer) => {
    setStatusConfirmCustomer(customer);
  };

  // CONFIRM BLOCK / UNBLOCK
  const confirmCustomerStatus = async () => {
    if (!statusConfirmCustomer) return;

    const customer = statusConfirmCustomer;
    const currentStatus = customer.account_status || "active";
    const newStatus =
      currentStatus === "blocked" ? "active" : "blocked";

    setUpdatingCustomerId(customer.id);

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please login as admin first.");
      }

      const response = await fetch(
        `${API_URL}/api/admin/customers/${customer.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            account_status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to update customer status."
        );
      }

      setCustomers((previous) =>
        previous.map((item) =>
          item.id === customer.id
            ? { ...item, account_status: newStatus }
            : item
        )
      );

      setSelectedCustomer((previous) =>
        previous && previous.id === customer.id
          ? { ...previous, account_status: newStatus }
          : previous
      );

      setStatusConfirmCustomer(null);

      showToast(data.message || "Customer status updated.", "success");

      await fetchCustomers(true);
    } catch (error) {
      console.error("CUSTOMER STATUS ERROR:", error);
      showToast(error.message || "Could not update customer status.", "error");
    } finally {
      setUpdatingCustomerId(null);
    }
  };


  // CUSTOMER DETAILS
  const openCustomer = async (customer) => {
    setSelectedCustomer(customer);
    setDetailsLoading(true);

    try {
      const token = getToken();

      const response = await fetch(
        `${API_URL}/api/admin/customers/${customer.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not load customer details.");
      }

      setSelectedCustomer(data.customer);

    } catch (error) {
      console.error("CUSTOMER DETAILS ERROR:", error);
      showToast(error.message || "Failed to load customer details.", "error");
      setSelectedCustomer(null);
    } finally {
      setDetailsLoading(false);
    }
  };

  // SEARCH, FILTER AND SORT
  const filteredCustomers = useMemo(() => {
    let result = [...customers];

    if (roleFilter !== "all") {
      result = result.filter((customer) => customer.role === roleFilter);
    }

    if (statusFilter !== "all") {
      result = result.filter(
        (customer) =>
          (customer.account_status || "active") === statusFilter
      );
    }

    if (search.trim()) {
      const term = search.trim().toLowerCase();

      result = result.filter((customer) =>
        [
          customer.id,
          customer.name,
          customer.email,
          customer.phone,
        ].some((value) =>
          String(value ?? "").toLowerCase().includes(term)
        )
      );
    }

    result.sort((a, b) => {
      const first = new Date(a.created_at).getTime() || 0;
      const second = new Date(b.created_at).getTime() || 0;

      return sortOrder === "newest"
        ? second - first
        : first - second;
    });

    return result;
  }, [customers, roleFilter, statusFilter, search, sortOrder]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / pageSize)
  );

  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, roleFilter, statusFilter, sortOrder, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const pageNumbers = Array.from(
    { length: totalPages },
    (_, index) => index + 1
  ).filter(
    (page) =>
      page === 1 ||
      page === totalPages ||
      Math.abs(page - currentPage) <= 1
  );

  return (
    <main className="min-h-screen bg-[#FFF8F3] px-4 pb-10 pt-5 text-[#2C0E05] sm:px-6 lg:px-8 lg:pl-[290px]">

      <style jsx global>{`
        @keyframes customerRise {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .customer-modal {
          animation: customerModal .25s ease-out both;
        }

        @keyframes customerModal {
          from { opacity: 0; transform: translateY(12px) scale(.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .customer-scroll::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }

        .customer-scroll::-webkit-scrollbar-thumb {
          background: #D9C3B7;
          border-radius: 10px;
        }

        button, select {
          cursor: pointer;
        }

        button:disabled {
          cursor: not-allowed;
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <div className="mx-auto max-w-[1500px]">

        {/* HERO */}
        <section className="relative mb-7 overflow-hidden rounded-[28px] bg-gradient-to-r from-[#321209] via-[#5A2B1A] to-[#986344] text-white shadow-[0_18px_45px_rgba(57,24,12,.18)]">
          <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full border-[34px] border-white/[.06]" />

          <div className="relative flex flex-col justify-between gap-6 px-6 py-8 sm:px-9 sm:py-10 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[.18em] text-[#F5D8AF]">
                <FiUsers size={14} />
                Customer management
              </span>

              <h1 className="mt-5 text-3xl font-black leading-tight sm:text-4xl">
                The people behind
                <br />
                <span className="text-[#F0C58A]">
                  every HomeBite order.
                </span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-white/70">
                View registered customers, explore their order activity and manage customer accounts.
              </p>

              <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5">
                  <FiUsers className="mr-2 inline" />
                  {stats.totalCustomers} customers
                </span>

                <span className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5">
                  <FiShoppingBag className="mr-2 inline" />
                  {stats.customersWithOrders} with orders
                </span>
              </div>
            </div>

            <div className="hidden shrink-0 items-center justify-center md:flex">
              <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-white/20 bg-white/[.08]">
                <div className="absolute inset-3 rounded-full border border-dashed border-[#F0C58A]/50" />
                <div className="flex h-24 w-24 items-center justify-center rounded-[30px] bg-gradient-to-br from-[#F6D6B4] to-[#D79A68] text-[#542615] shadow-xl">
                  <FiUsers size={43} />
                </div>
                <span className="absolute -right-2 top-5 rounded-xl bg-[#E8F2E7] px-3 py-2 text-[10px] font-black text-[#47704C]">
                  COMMUNITY
                </span>
                <span className="absolute -bottom-1 -left-5 rounded-xl bg-[#F8E7D9] px-3 py-2 text-[10px] font-black text-[#8A5032]">
                  HOMEBITE
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Customers"
            value={stats.totalCustomers}
            note="Registered customer accounts"
            icon={FiUsers}
            tone="bg-gradient-to-br from-[#FBE5D8] to-[#F8D8C6]"
            loading={loading}
            delay={0.04}
          />

          <StatCard
            title="New This Month"
            value={stats.newThisMonth}
            note="Joined during this month"
            icon={FiUserPlus}
            tone="bg-gradient-to-br from-[#E8E8FF] to-[#DADDFB]"
            loading={loading}
            delay={0.1}
          />

          <StatCard
            title="Customers With Orders"
            value={stats.customersWithOrders}
            note="Placed at least one order"
            icon={FiShoppingBag}
            tone="bg-gradient-to-br from-[#DFF1E4] to-[#CDE8D6]"
            loading={loading}
            delay={0.16}
          />

          <StatCard
            title="Blocked Customers"
            value={stats.blockedCustomers}
            note="Currently blocked accounts"
            icon={FiShield}
            tone="bg-gradient-to-br from-[#F8E1E1] to-[#F3CDCD]"
            loading={loading}
            delay={0.22}
          />
        </section>

        {/* CUSTOMER TABLE */}
        <section className="overflow-hidden rounded-[24px] border border-[#F0E3DC] bg-white shadow-[0_10px_35px_rgba(75,39,22,.06)]">

          <div className="flex flex-col gap-4 border-b border-[#F2E8E2] px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-black text-[#35170D]">
                Registered accounts
              </h2>
              <p className="mt-1 text-xs text-[#9A8981]">
                Search, explore and manage HomeBite customer records.
              </p>
            </div>

            <button
              onClick={() => fetchCustomers(true)}
              disabled={refreshing || loading}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-[#EBDDD3] bg-[#FFF9F5] px-4 py-2.5 text-xs font-bold text-[#79513B] hover:bg-[#F8EAE1] disabled:opacity-60 lg:self-auto"
            >
              <FiRefreshCw className={refreshing ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          {/* SEARCH AND FILTERS */}
          <div className="grid gap-3 border-b border-[#F5ECE7] bg-[#FFFCFA] p-4 sm:p-5 lg:grid-cols-[minmax(220px,1fr)_160px_160px_160px]">

            <div className="relative">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B08A75]" size={17} />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, phone or ID..."
                className="h-11 w-full rounded-xl border border-[#EDE0D8] bg-white pl-11 pr-4 text-sm text-[#432719] outline-none placeholder:text-[#B6A59B] focus:border-[#B08A55] focus:ring-4 focus:ring-[#B08A55]/10"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-11 rounded-xl border border-[#EDE0D8] bg-white px-3 text-sm font-semibold text-[#72513F] outline-none"
            >
              <option value="customer">Customers only</option>
              <option value="all">All accounts</option>
              <option value="admin">Admins only</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-11 rounded-xl border border-[#EDE0D8] bg-white px-3 text-sm font-semibold text-[#72513F] outline-none"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="blocked">Blocked</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="h-11 rounded-xl border border-[#EDE0D8] bg-white px-3 text-sm font-semibold text-[#72513F] outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>

          {loading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[70px] animate-pulse rounded-xl bg-[#F8F0EB]"
                />
              ))}
            </div>
          ) : paginatedCustomers.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-16 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-[26px] bg-[#FFF0E8] text-[#B08A55]">
                <FiUsers size={34} />
              </div>

              <h3 className="mt-5 text-lg font-black text-[#35170D]">
                {customers.length
                  ? "No matching accounts"
                  : "No customers yet"}
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-[#9A8981]">
                {customers.length
                  ? "Try another search keyword or change the filters."
                  : "Newly registered HomeBite customers will appear here."}
              </p>

              {(search || statusFilter !== "all") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                  }}
                  className="mt-4 rounded-xl bg-[#542416] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#713A24]"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="customer-scroll overflow-x-auto">
                <table className="w-full min-w-[1100px] text-left">
                  <thead>
                    <tr className="border-b border-[#F0E5DF] bg-[#FFF9F5] text-[10px] font-extrabold uppercase tracking-[.12em] text-[#A18D83]">
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Contact</th>
                      <th className="px-5 py-4">Orders</th>
                      <th className="px-5 py-4">Total spent</th>
                      <th className="px-5 py-4">Joined</th>
                      <th className="px-5 py-4">Role</th>
                      <th className="px-5 py-4">Account status</th>
                      <th className="px-5 py-4 text-center">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedCustomers.map((customer, index) => {
                      const blocked =
                        customer.account_status === "blocked";

                      return (
                        <tr
                          key={customer.id}
                          className="border-b border-[#F5ECE7] transition-colors hover:bg-[#FFFAF7]"
                          style={{
                            animation: `customerRise .35s ease ${index * .045}s both`,
                          }}
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] text-sm font-black ${
                                avatarColors[
                                  Number(customer.id) % avatarColors.length
                                ]
                              }`}>
                                {initials(customer.name)}
                              </div>

                              <div className="min-w-0">
                                <p className="max-w-[190px] truncate text-sm font-extrabold text-[#432719]">
                                  {customer.name}
                                </p>
                                <p className="mt-1 text-[10px] font-semibold text-[#B09B90]">
                                  ID: #{customer.id}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <p className="max-w-[220px] truncate text-xs font-semibold text-[#684B3B]">
                              {customer.email}
                            </p>
                            <p className="mt-1 text-[11px] text-[#A18D83]">
                              {customer.phone || "No phone added"}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAF3EC] px-2.5 py-1.5 text-xs font-extrabold text-[#4E7958]">
                              <FiShoppingBag size={12} />
                              {Number(customer.total_orders || 0)}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-xs font-extrabold text-[#65432F]">
                            {money(customer.total_spent)}
                          </td>

                          <td className="px-5 py-4 text-xs font-semibold text-[#8D7970]">
                            {dateText(customer.created_at)}
                          </td>

                          <td className="px-5 py-4">
                            <span className={`rounded-full px-3 py-1.5 text-[10px] font-extrabold uppercase ${
                              customer.role === "admin"
                                ? "bg-[#ECEBFF] text-[#5C58A4]"
                                : "bg-[#F8EADF] text-[#96613F]"
                            }`}>
                              {customer.role || "customer"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-extrabold uppercase ${
                              blocked
                                ? "bg-rose-50 text-rose-700"
                                : "bg-emerald-50 text-emerald-700"
                            }`}>
                              {blocked ? <FiLock size={11} /> : <FiCheckCircle size={11} />}
                              {customer.account_status || "active"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => openCustomer(customer)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAD9CE] bg-white px-3 py-2 text-[11px] font-extrabold text-[#875638] shadow-sm hover:bg-[#FFF5EE]"
                              >
                                <FiEye size={14} />
                                View
                              </button>

                              {customer.role === "customer" && (
                                <button
                                  onClick={() => toggleCustomerStatus(customer)}
                                  disabled={updatingCustomerId === customer.id}
                                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-extrabold disabled:opacity-50 ${
                                    blocked
                                      ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                      : "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                                  }`}
                                >
                                  {updatingCustomerId === customer.id ? (
                                    <FiLoader className="animate-spin" size={13} />
                                  ) : blocked ? (
                                    <FiUnlock size={13} />
                                  ) : (
                                    <FiLock size={13} />
                                  )}

                                  {updatingCustomerId === customer.id
                                    ? "Updating..."
                                    : blocked
                                      ? "Unblock"
                                      : "Block"}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION */}
              <footer className="flex flex-col gap-4 border-t border-[#F2E8E2] bg-[#FFFCFA] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-xs text-[#927D72]">
                    Showing{" "}
                    <strong className="text-[#563421]">
                      {(currentPage - 1) * pageSize + 1}–{Math.min(
                        currentPage * pageSize,
                        filteredCustomers.length
                      )}
                    </strong>{" "}
                    of{" "}
                    <strong className="text-[#563421]">
                      {filteredCustomers.length}
                    </strong>{" "}
                    accounts
                  </p>

                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="h-8 rounded-lg border border-[#EBDDD3] bg-white px-2 text-[11px] font-bold text-[#745344]"
                  >
                    {PAGE_SIZE_OPTIONS.map((size) => (
                      <option key={size} value={size}>
                        {size} per page
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    disabled={currentPage === 1}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EBDDD3] text-[#745344] hover:bg-[#FFF1E7] disabled:opacity-40"
                  >
                    <FiChevronLeft />
                  </button>

                  {pageNumbers.map((page, index) => (
                    <span key={page} className="contents">
                      {index > 0 &&
                        pageNumbers[index - 1] !== page - 1 && (
                          <span className="px-1 text-[#A18D83]">…</span>
                        )}

                      <button
                        onClick={() => setCurrentPage(page)}
                        className={`h-9 min-w-9 rounded-xl px-3 text-xs font-extrabold ${
                          currentPage === page
                            ? "bg-[#542416] text-white shadow-md"
                            : "border border-[#EBDDD3] text-[#745344] hover:bg-[#FFF1E7]"
                        }`}
                      >
                        {page}
                      </button>
                    </span>
                  ))}

                  <button
                    onClick={() =>
                      setCurrentPage((page) =>
                        Math.min(totalPages, page + 1)
                      )
                    }
                    disabled={currentPage === totalPages}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EBDDD3] text-[#745344] hover:bg-[#FFF1E7] disabled:opacity-40"
                  >
                    <FiChevronRight />
                  </button>
                </div>
              </footer>
            </>
          )}
        </section>

        <p className="mt-5 text-center text-[10px] font-medium tracking-wide text-[#B09B90]">
          HOMEBITE · CUSTOMER CARE STARTS WITH KNOWING OUR COMMUNITY
        </p>
      </div>



      {/* BLOCK / UNBLOCK CONFIRMATION CARD */}
      {statusConfirmCustomer && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-[#1D0B06]/65 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              updatingCustomerId === null
            ) {
              setStatusConfirmCustomer(null);
            }
          }}
        >
          <div className="customer-modal w-full max-w-md overflow-hidden rounded-[26px] border border-white/70 bg-[#FFFCF9] shadow-2xl">

            <div className="flex justify-end px-5 pt-5">
              <button
                type="button"
                onClick={() => setStatusConfirmCustomer(null)}
                disabled={updatingCustomerId !== null}
                className="cursor-pointer rounded-xl bg-[#F7EDE7] p-2.5 text-[#70452F] transition hover:bg-[#F0DED2] disabled:opacity-50"
              >
                <FiX size={19} />
              </button>
            </div>

            <div className="px-6 pb-7 text-center">

              <div
                className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                  statusConfirmCustomer.account_status === "blocked"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-rose-100 text-rose-600"
                }`}
              >
                {statusConfirmCustomer.account_status === "blocked" ? (
                  <FiUnlock size={28} />
                ) : (
                  <FiLock size={28} />
                )}
              </div>

              <h3 className="mt-5 text-xl font-black text-[#35170D]">
                {statusConfirmCustomer.account_status === "blocked"
                  ? "Unblock Customer?"
                  : "Block Customer?"}
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#8D7970]">
                Are you sure you want to{" "}
                <strong className="text-[#4B2A1B]">
                  {statusConfirmCustomer.account_status === "blocked"
                    ? "unblock"
                    : "block"}
                </strong>{" "}
                <strong className="text-[#4B2A1B]">
                  {statusConfirmCustomer.name}
                </strong>
                ?
              </p>

              <p className="mt-2 text-xs leading-5 text-[#A18D83]">
                {statusConfirmCustomer.account_status === "blocked"
                  ? "This customer account will become active again."
                  : "This customer account will be marked as blocked."}
              </p>

              <div className="mt-7 grid grid-cols-2 gap-3">

                {/* CANCEL BUTTON */}
                <button
                  type="button"
                  onClick={() => setStatusConfirmCustomer(null)}
                  disabled={updatingCustomerId !== null}
                  className="cursor-pointer rounded-xl border border-[#EADDD4] bg-white px-4 py-3 text-sm font-bold text-[#79513B] transition hover:bg-[#F8EEE8] disabled:opacity-50"
                >
                  Cancel
                </button>

                {/* CONFIRM BUTTON */}
                <button
                  type="button"
                  onClick={confirmCustomerStatus}
                  disabled={updatingCustomerId !== null}
                  className={`cursor-pointer rounded-xl px-4 py-3 text-sm font-bold text-white shadow-md transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    statusConfirmCustomer.account_status === "blocked"
                      ? "bg-emerald-700 hover:bg-emerald-800"
                      : "bg-[#A33D35] hover:bg-[#842E28]"
                  }`}
                >
                  {updatingCustomerId === statusConfirmCustomer.id
                    ? "Please wait..."
                    : "Yes, Confirm"}
                </button>

              </div>
            </div>
          </div>
        </div>
      )}


      <CustomerModal
        customer={selectedCustomer}
        loading={detailsLoading}
        onClose={() => setSelectedCustomer(null)}
      />

      <Toast
        toast={toast}
        onClose={() => setToast(null)}
      />
    </main>
  );
}
