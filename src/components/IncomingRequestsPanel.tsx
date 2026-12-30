
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import type { MyListingItem } from "@/data/my-items";

const STORAGE_KEY = "keeraya-borrow-requests";
const CONVERSATIONS_KEY = "keeraya-conversations";
const UPDATE_EVENT = "keeraya-requests-updated";
const CONVERSATIONS_EVENT = "keeraya-conversations-updated";

type RequestStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Completed"
  | "Cancelled";

interface BorrowRequest {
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
}

interface Conversation {
  id: string;
  requestId: string;
  itemId: string;
  itemName: string;
  ownerName: string;
  createdAt: string;
  messages: {
    id: string;
    sender: string;
    text: string;
    sentAt: string;
  }[];
}

interface Props {
  items: MyListingItem[];
}

// Load requests from localStorage.
function getStoredRequests(): BorrowRequest[] {
  if (typeof window === "undefined") return [];

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Unable to load incoming requests:", error);
    return [];
  }
}

// Create a conversation for an approved request.
function createConversation(request: BorrowRequest) {
  try {
    const saved = localStorage.getItem(CONVERSATIONS_KEY);
    const parsed = saved ? JSON.parse(saved) : [];

    const conversations: Conversation[] = Array.isArray(parsed)
      ? parsed
      : [];

    // Prevent duplicate conversations for the same request.
    const alreadyExists = conversations.some(
      (conversation) => conversation.requestId === request.id
    );

    if (alreadyExists) return;

    const newConversation: Conversation = {
      id: crypto.randomUUID(),
      requestId: request.id,
      itemId: request.itemId,
      itemName: request.itemName,
      ownerName: request.ownerName,
      createdAt: new Date().toISOString(),
      messages: [],
    };

    localStorage.setItem(
      CONVERSATIONS_KEY,
      JSON.stringify([...conversations, newConversation])
    );

    window.dispatchEvent(
      new Event(CONVERSATIONS_EVENT)
    );
  } catch (error) {
    console.error("Unable to create conversation:", error);
    throw error;
  }
}

export function IncomingRequestsPanel({ items }: Props) {
  const [requests, setRequests] = useState<BorrowRequest[]>(
    getStoredRequests
  );

  // Refresh requests when localStorage changes.
  const loadRequests = useCallback(() => {
    setRequests(getStoredRequests());
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        loadRequests();
      }
    };

    const handleUpdate = () => {
      loadRequests();
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener(UPDATE_EVENT, handleUpdate);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(UPDATE_EVENT, handleUpdate);
    };
  }, [loadRequests]);

  // Identify items belonging to this owner.
  const ownedItemIds = useMemo(
    () => new Set(items.map((item) => item.id)),
    [items]
  );

  // Show only requests for the owner's listed items.
  const incomingRequests = useMemo(
    () =>
      requests.filter((request) =>
        ownedItemIds.has(request.itemId)
      ),
    [requests, ownedItemIds]
  );

  const pendingCount = incomingRequests.filter(
    (request) => request.status === "Pending"
  ).length;

  // Approve or reject a pending request.
  const updateRequest = (
    requestId: string,
    status: "Approved" | "Rejected"
  ) => {
    const targetRequest = requests.find(
      (request) =>
        request.id === requestId &&
        request.status === "Pending"
    );

    if (!targetRequest) return;

    const updatedRequests = requests.map((request) =>
      request.id === requestId &&
      request.status === "Pending"
        ? { ...request, status }
        : request
    );

    // STEP 1: Save the request status first.
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedRequests)
      );

      setRequests(updatedRequests);

      window.dispatchEvent(
        new Event(UPDATE_EVENT)
      );
    } catch (error) {
      console.error("Unable to update request:", error);

      alert(
        "Unable to update this request. Please try again."
      );

      return;
    }

    // STEP 2: Create a conversation after successful approval.
    if (status === "Approved") {
      try {
        createConversation({
          ...targetRequest,
          status: "Approved",
        });
      } catch (error) {
        console.error(
          "Request approved, but conversation creation failed:",
          error
        );

        alert(
          "Request approved successfully, but the conversation could not be created."
        );
      }
    }
  };

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <p className="text-sm font-semibold text-red-600">
            OWNER DASHBOARD
          </p>

          <h2 className="mt-1 text-2xl font-bold tracking-tight">
            Incoming requests
            <span className="text-red-600">.</span>
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Review and manage requests for your listed items.
          </p>
        </div>

        <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-semibold text-amber-700">
          {pendingCount} pending
        </span>
      </div>

      {incomingRequests.length === 0 ? (
        <div className="rounded-2xl border border-black/10 bg-white px-6 py-12 text-center">
          <div className="text-4xl mb-3">📦</div>

          <h3 className="text-lg font-bold">
            No incoming requests yet
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Borrow requests for your listed items will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {incomingRequests.map((request) => {
            const pending = request.status === "Pending";

            return (
              <article
                key={request.id}
                className="rounded-2xl border border-black/10 bg-white p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                    {request.image ? (
                      <Image
                        src={request.image}
                        alt={request.itemName}
                        fill
                        sizes="96px"
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-3xl">
                        📦
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg font-bold">
                        {request.itemName}
                      </h3>

                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                          request.status === "Pending"
                            ? "border-amber-200 bg-amber-50 text-amber-700"
                            : request.status === "Approved"
                              ? "border-green-200 bg-green-50 text-green-700"
                              : request.status === "Rejected"
                                ? "border-red-200 bg-red-50 text-red-700"
                                : "border-gray-200 bg-gray-100 text-gray-600"
                        }`}
                      >
                        {request.status}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-gray-500">
                      Request ID: {request.id.slice(0, 8)}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Requested on: {request.requestedAt}
                    </p>

                    {request.ownerMessage && (
                      <p className="mt-2 text-sm text-gray-600">
                        Owner message: {request.ownerMessage}
                      </p>
                    )}

                    {pending ? (
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateRequest(
                              request.id,
                              "Approved"
                            )
                          }
                          className="rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
                        >
                          ✓ Approve
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            updateRequest(
                              request.id,
                              "Rejected"
                            )
                          }
                          className="rounded-xl border border-red-200 bg-white px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                        >
                          ✕ Reject
                        </button>
                      </div>
                    ) : (
                      <p className="mt-4 text-xs text-gray-400">
                        This request has already been processed.
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
