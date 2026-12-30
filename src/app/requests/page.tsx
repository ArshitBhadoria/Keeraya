
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type RequestStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Completed"
  | "Cancelled";

type BorrowRequest = {
  id: string;
  itemId: string;
  itemName: string;
  image?: string;
  ownerName: string;
  requestedAt: string;
  startDate: string;
  endDate: string;
  status: RequestStatus;
  ownerMessage?: string;
};

const STORAGE_KEY = "keeraya-borrow-requests";
const UPDATE_EVENT = "keeraya-requests-updated";

const filters = [
  "All",
  "Pending",
  "Approved",
  "Rejected",
  "Completed",
  "Cancelled",
] as const;

type Filter = (typeof filters)[number];

export default function RequestsPage() {
  const [requests, setRequests] = useState<BorrowRequest[]>([]);
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const [search, setSearch] = useState("");
  const [loaded, setLoaded] = useState(false);

  // Read requests from localStorage
  const readRequests = (): BorrowRequest[] => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];

      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error("Unable to read requests:", error);
      return [];
    }
  };

  // Load requests initially
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const savedRequests = readRequests();

      setRequests(savedRequests);
      setLoaded(true);
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  // Synchronize requests across components and browser tabs
  useEffect(() => {
    const syncRequests = () => {
      const updatedRequests = readRequests();
      setRequests(updatedRequests);
    };

    window.addEventListener("storage", syncRequests);
    window.addEventListener(UPDATE_EVENT, syncRequests);

    return () => {
      window.removeEventListener("storage", syncRequests);
      window.removeEventListener(UPDATE_EVENT, syncRequests);
    };
  }, []);

  // Save requests whenever they change
  useEffect(() => {
    if (!loaded) return;

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(requests)
    );
  }, [requests, loaded]);

  // Filter requests
  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesFilter =
        activeFilter === "All" ||
        request.status === activeFilter;

      const matchesSearch =
        request.itemName.toLowerCase().includes(search.toLowerCase()) ||
        request.ownerName.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [requests, activeFilter, search]);

  // Count by status
  const count = (status: RequestStatus) =>
    requests.filter((request) => request.status === status).length;

  // Total excludes cancelled requests
  const totalRequests = requests.filter(
    (request) => request.status !== "Cancelled"
  ).length;

  // Cancel request
  const cancelRequest = (id: string) => {
    if (!window.confirm("Are you sure you want to cancel this request?")) {
      return;
    }

    const updatedRequests = requests.map((request) =>
      request.id === id && request.status === "Pending"
        ? { ...request, status: "Cancelled" as RequestStatus }
        : request
    );

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedRequests)
    );

    setRequests(updatedRequests);

    window.dispatchEvent(new Event(UPDATE_EVENT));
  };

  // Format dates
  const formatDate = (date: string) => {
    if (!date) return "Not scheduled";

    const parsed = new Date(
      date + (date.length === 10 ? "T00:00:00" : "")
    );

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Status styles
  const statusStyle = (status: RequestStatus) => {
    switch (status) {
      case "Pending":
        return "bg-amber-50 text-amber-700 border-amber-200";

      case "Approved":
        return "bg-green-50 text-green-700 border-green-200";

      case "Rejected":
        return "bg-red-50 text-red-700 border-red-200";

      case "Completed":
        return "bg-blue-50 text-blue-700 border-blue-200";

      case "Cancelled":
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  if (!loaded) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        Loading your requests...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafafa] text-[#171717]">
      <div className="max-w-[1250px] mx-auto px-5 md:px-10 py-12">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
          <div>
            <p className="text-sm font-semibold text-red-600 mb-2">
              YOUR ACTIVITY
            </p>

            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              My requests<span className="text-red-600">.</span>
            </h1>

            <p className="text-gray-500 mt-3">
              Track your borrow requests and rental schedules.
            </p>
          </div>

          <Link
            href="/browse"
            className="bg-black text-white rounded-full px-7 py-3 font-semibold hover:bg-red-600 transition text-center"
          >
            Browse items →
          </Link>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            {
              label: "Total requests",
              value: totalRequests,
              color: "text-black",
            },
            {
              label: "Pending",
              value: count("Pending"),
              color: "text-amber-600",
            },
            {
              label: "Approved",
              value: count("Approved"),
              color: "text-green-600",
            },
            {
              label: "Completed",
              value: count("Completed"),
              color: "text-blue-600",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-white border border-gray-200 rounded-2xl p-6"
            >
              <p className="text-sm text-gray-500">
                {item.label}
              </p>

              <h2 className={`text-3xl font-bold mt-2 ${item.color}`}>
                {item.value}
              </h2>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-6">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by item or owner..."
            className="w-full outline-none bg-transparent text-base"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-5">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-5 py-2.5 rounded-full whitespace-nowrap text-sm font-semibold transition ${
                activeFilter === filter
                  ? "bg-black text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-black"
              }`}
            >
              {filter}

              {filter !== "All" && (
                <span className="ml-2 opacity-70">
                  {count(filter)}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Requests */}
        <div className="space-y-4">
          {filteredRequests.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-3xl py-20 px-5 text-center">
              <div className="text-5xl mb-5">📦</div>

              <h2 className="text-2xl font-bold">
                {search || activeFilter !== "All"
                  ? "No matching requests"
                  : "No requests yet"}
              </h2>

              <p className="text-gray-500 mt-3 max-w-md mx-auto">
                {search || activeFilter !== "All"
                  ? "Try changing your search or filter."
                  : "When you request an item from an owner, it will appear here."}
              </p>

              <Link
                href="/browse"
                className="inline-block mt-7 bg-black text-white rounded-full px-7 py-3 font-semibold hover:bg-red-600 transition"
              >
                Explore items
              </Link>
            </div>
          ) : (
            filteredRequests.map((request) => (
              <div
                key={request.id}
                className="bg-white border border-gray-200 rounded-2xl p-5 md:p-7 hover:shadow-md transition"
              >
                <div className="flex flex-col md:flex-row gap-5">

                  {/* Image */}
                  <div className="w-full md:w-36 h-36 bg-gray-100 rounded-xl overflow-hidden shrink-0">
                    {request.image ? (
                      <img
                        src={request.image}
                        alt={request.itemName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">
                        📦
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold">
                          {request.itemName}
                        </h3>

                        <p className="text-sm text-gray-500 mt-1">
                          Owner: {request.ownerName}
                        </p>
                      </div>

                      <span
                        className={`h-fit px-3 py-1.5 rounded-full border text-xs font-semibold ${statusStyle(request.status)}`}
                      >
                        {request.status}
                      </span>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-4 mt-6">
                      <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wide">
                          Pickup date
                        </p>

                        <p className="font-semibold mt-1">
                          {formatDate(request.startDate)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wide">
                          Return date
                        </p>

                        <p className="font-semibold mt-1">
                          {formatDate(request.endDate)}
                        </p>
                      </div>
                    </div>

                    {/* Owner message */}
                    {request.ownerMessage && (
                      <div className="mt-5 p-4 bg-gray-50 rounded-xl">
                        <p className="text-xs text-gray-400 uppercase font-semibold mb-1">
                          Owner response
                        </p>

                        <p className="text-sm text-gray-700">
                          {request.ownerMessage}
                        </p>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex flex-wrap justify-between items-center gap-3 mt-5 pt-4 border-t border-gray-100">
                      <p className="text-xs text-gray-400">
                        Requested on {formatDate(request.requestedAt)}
                      </p>

                      {request.status === "Pending" && (
                        <button
                          onClick={() => cancelRequest(request.id)}
                          className="text-sm font-semibold text-red-600 hover:text-red-800"
                        >
                          Cancel request
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-12">
          Keeraya · Your borrowing activity
        </p>

      </div>
    </main>
  );
}
