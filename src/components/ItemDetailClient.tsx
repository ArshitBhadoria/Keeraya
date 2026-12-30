
"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import {
  CATEGORY_LABEL_BY_SLUG,
  formatDistance,
  getTodayIsoDate,
  isAvailableForRange,
  type BrowseItem,
} from "@/data/items";

import {
  buildLoginHref,
  getCustomListedItem,
  getLastBrowseUrl,
  useAuth,
} from "@/lib/auth";

interface ItemDetailClientProps {
  itemId: string;
  initialItem: BrowseItem | null;
}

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

const REQUESTS_STORAGE_KEY = "keeraya-borrow-requests";

export function ItemDetailClient({
  itemId,
  initialItem,
}: ItemDetailClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoggedIn } = useAuth();

  const [backHref, setBackHref] = useState("/browse");
  const [customItem, setCustomItem] = useState<BrowseItem | null>(null);
  const [requested, setRequested] = useState(false);

  const isPublished = searchParams.get("published") === "1";

  // Get saved requests
  const getSavedRequests = (): BorrowRequest[] => {
    try {
      const saved = localStorage.getItem(REQUESTS_STORAGE_KEY);

      if (!saved) return [];

      const parsed = JSON.parse(saved);

      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error("Unable to read requests:", error);
      return [];
    }
  };

  // Load browse URL and custom item
  useEffect(() => {
    const savedUrl = getLastBrowseUrl();

    requestAnimationFrame(() => {
      setBackHref(savedUrl);

      if (!initialItem) {
        const listed = getCustomListedItem(itemId);

        if (listed) {
          setCustomItem(listed);
        }
      }
    });
  }, [initialItem, itemId]);

  const item = initialItem ?? customItem;

  // Check whether item has already been requested
  useEffect(() => {
    const checkRequest = () => {
      const savedRequests = getSavedRequests();

      const exists = savedRequests.some(
        (request) =>
          request.itemId === itemId &&
          request.status !== "Cancelled" &&
          request.status !== "Rejected"
      );

      setRequested(exists);
    };

    checkRequest();

    window.addEventListener("storage", checkRequest);
    window.addEventListener("keeraya-requests-updated", checkRequest);

    return () => {
      window.removeEventListener("storage", checkRequest);
      window.removeEventListener("keeraya-requests-updated", checkRequest);
    };
  }, [itemId]);

  // Submit borrow request
  const handleRequestClick = () => {
    if (!item) return;

    if (!isLoggedIn) {
      router.push(buildLoginHref(`/items/${item.id}`));
      return;
    }

    try {
      const savedRequests = getSavedRequests();

      const alreadyRequested = savedRequests.some(
        (request) =>
          request.itemId === item.id &&
          request.status !== "Cancelled" &&
          request.status !== "Rejected"
      );

      if (alreadyRequested) {
        setRequested(true);
        alert("You have already requested this item!");
        return;
      }

      const newRequest: BorrowRequest = {
        id: crypto.randomUUID(),
        itemId: item.id,
        itemName: item.title,
        image: item.photo,
        ownerName: item.owner,
        requestedAt: getTodayIsoDate(),
        startDate: "",
        endDate: "",
        status: "Pending",
        ownerMessage: "",
      };

      const updatedRequests = [...savedRequests, newRequest];

      // Save to localStorage
      localStorage.setItem(
        REQUESTS_STORAGE_KEY,
        JSON.stringify(updatedRequests)
      );

      // Notify components in the current tab
      window.dispatchEvent(
        new Event("keeraya-requests-updated")
      );

      setRequested(true);

      alert("Your borrow request has been submitted!");
    } catch (error) {
      console.error("Request submission failed:", error);
      alert("Unable to submit your request. Please try again.");
    }
  };

  // Listing not found
  if (!item) {
    return (
      <section className="mx-auto w-full max-w-[1440px] px-8 pt-28 pb-14 md:pt-32 md:pb-16">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 rounded-md py-1 text-[13.5px] font-medium text-[#5c5d63] hover:text-black"
        >
          ← Back to browse
        </Link>

        <div className="mt-8 rounded-[24px] border border-black/10 bg-white p-10 text-center">
          <h1 className="text-[28px] font-extrabold sm:text-[34px]">
            Listing not found
            <span className="text-[#e81e1e]">.</span>
          </h1>

          <p className="mt-2 text-[14.5px] text-[#5c5d63]">
            This item may have been removed or is not available right now.
          </p>

          <Link
            href={backHref}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-[14px] bg-[#111111] px-6 text-[14px] font-medium text-white"
          >
            Back to browse
          </Link>
        </div>
      </section>
    );
  }

  const availableToday = isAvailableForRange(
    item,
    getTodayIsoDate(),
    getTodayIsoDate()
  );

  return (
    <section className="mx-auto w-full max-w-[1440px] px-8 pt-28 pb-14 md:pt-32 md:pb-16">

      {/* Back button */}
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 rounded-md py-1 text-[13.5px] font-medium text-[#5c5d63] transition-colors hover:text-[#111111]"
      >
        ← Back to browse
      </Link>

      {/* Published message */}
      {isPublished && (
        <div className="mt-5 flex flex-col gap-4 rounded-[20px] border border-[#e81e1e]/35 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[15px] font-semibold text-[#141416]">
              Your item is live
            </p>

            <p className="text-[13px] text-[#5c5d63]">
              Neighbours nearby can now discover and request it.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/list"
              className="rounded-[12px] bg-[#111111] px-4 py-3 text-[13px] text-white"
            >
              List another
            </Link>

            <Link
              href={backHref}
              className="rounded-[12px] border border-black/15 px-4 py-3 text-[13px]"
            >
              Back to browse
            </Link>
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">

        {/* Item image */}
        <div className="lg:col-span-5">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[24px] border border-black/10 bg-[#ececef]">
            <Image
              src={item.photo}
              alt={item.alt}
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Item details */}
        <div className="flex flex-col justify-between rounded-[24px] border border-black/10 bg-white p-6 sm:p-8 lg:col-span-7">

          <div>
            {/* Category */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border bg-[#FAFAFA] px-3 py-1 text-[12px]">
                {CATEGORY_LABEL_BY_SLUG[item.category]}
              </span>

              <span className="rounded-full border bg-[#FAFAFA] px-3 py-1 text-[12px]">
                {item.condition}
              </span>

              <span className="rounded-full border bg-[#FAFAFA] px-3 py-1 text-[12px]">
                {formatDistance(item.distance)} away
              </span>
            </div>

            {/* Title */}
            <h1 className="mt-4 text-[30px] font-extrabold sm:text-[40px]">
              {item.title}
              <span className="text-[#e81e1e]">.</span>
            </h1>

            {/* Owner and rating */}
            <div className="mt-3 flex flex-wrap items-center gap-4 text-[14px] text-[#5c5d63]">
              <span>
                Listed by{" "}
                <strong className="text-[#141416]">
                  {item.owner}
                </strong>
              </span>

              <span className="font-medium text-[#141416]">
                ★ {item.rating.toFixed(1)} rating
              </span>
            </div>

            {/* Price */}
            <div className="mt-7 grid grid-cols-2 gap-4 rounded-[18px] border border-black/[0.08] bg-[#FAFAFA] p-5">
              <div>
                <span className="block text-[12px] text-[#6b6d75]">
                  Daily rate
                </span>

                <span className="mt-1 block text-[26px] font-bold">
                  ₹{item.price}
                  <span className="text-[14px] font-normal">/day</span>
                </span>
              </div>

              <div>
                <span className="block text-[12px] text-[#6b6d75]">
                  Refundable deposit
                </span>

                <span className="mt-1 block text-[26px] font-bold">
                  ₹{item.deposit.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Availability */}
            <div className="mt-6 space-y-2.5 text-[14px] text-[#5c5d63]">
              <p>
                <strong className="text-[#141416]">
                  Availability:
                </strong>{" "}
                {availableToday
                  ? "Available for pickup today"
                  : "Available for upcoming dates"}
              </p>

              <p>
                <strong className="text-[#141416]">
                  Handover safety:
                </strong>{" "}
                Deposit agreed upfront and condition recorded in photos at
                pickup and return.
              </p>
            </div>
          </div>

          {/* Request button */}
          <div className="mt-8 flex flex-col gap-3 border-t border-black/[0.08] pt-6 sm:flex-row sm:items-center">

            <button
              type="button"
              onClick={handleRequestClick}
              disabled={requested}
              className={`inline-flex h-12 flex-1 items-center justify-center rounded-[14px] px-6 text-[15px] font-medium text-white transition-colors ${
                requested
                  ? "cursor-not-allowed bg-green-600"
                  : "cursor-pointer bg-[#111111] hover:bg-[#2a2a2a]"
              }`}
            >
              {requested ? "✓ Request sent" : "Request to borrow"}
            </button>

            <Link
              href={backHref}
              className="inline-flex h-12 items-center justify-center rounded-[14px] border border-black/15 bg-white px-6 text-[14.5px] font-medium"
            >
              Back to browse
            </Link>
          </div>

          {/* View request */}
          {requested && (
            <Link
              href="/requests"
              className="mt-4 text-center text-sm font-semibold text-red-600 hover:underline"
            >
              View your request →
            </Link>
          )}

        </div>
      </div>
    </section>
  );
}
