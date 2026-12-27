"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BROWSE_ITEMS,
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

  useEffect(() => {
    const savedUrl = getLastBrowseUrl();
    requestAnimationFrame(() => {
      setBackHref(savedUrl);
      if (!initialItem) {
        const listed = getCustomListedItem(itemId);
        if (listed) setCustomItem(listed);
      }
    });
  }, [initialItem, itemId]);

  const item = initialItem ?? customItem;

  if (!item) {
    return (
      <section className="mx-auto w-full max-w-[1440px] px-8 pt-28 pb-14 md:pt-32 md:pb-16">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 rounded-md py-1 text-[13.5px] font-medium text-[#5c5d63] transition-colors hover:text-[#111111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
        >
          <svg
            aria-hidden="true"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          <span>Back to browse</span>
        </Link>

        <div className="mt-8 rounded-[24px] border border-black/10 bg-white p-10 text-center">
          <h1 className="font-[family-name:var(--font-bricolage)] text-[28px] font-extrabold tracking-[-0.03em] text-[#141416] sm:text-[34px]">
            Listing not found<span className="text-[#e81e1e]">.</span>
          </h1>
          <p className="mt-2 text-[14.5px] text-[#5c5d63]">
            This item may have been removed or is not available right now.
          </p>
          <Link
            href={backHref}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-[14px] bg-[#111111] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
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

  const handleRequestClick = () => {
    if (!isLoggedIn) {
      router.push(buildLoginHref(`/items/${item.id}`));
      return;
    }
    setRequested((prev) => !prev);
  };

  return (
    <section className="mx-auto w-full max-w-[1440px] px-8 pt-28 pb-14 md:pt-32 md:pb-16">
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 rounded-md py-1 text-[13.5px] font-medium tracking-[-0.01em] text-[#5c5d63] transition-colors hover:text-[#111111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
      >
        <svg
          aria-hidden="true"
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </svg>
        <span>Back to browse</span>
      </Link>

      {/* Post-publish banner when redirected from /list */}
      {isPublished && (
        <div
          role="status"
          className="mt-5 flex flex-col gap-4 rounded-[20px] border border-[#e81e1e]/35 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e81e1e] text-white">
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
            <div>
              <p className="text-[15px] font-semibold text-[#141416]">
                Your item is live
              </p>
              <p className="text-[13px] text-[#5c5d63]">
                Neighbours nearby can now discover and request it.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/list"
              className="inline-flex h-10 items-center justify-center rounded-[12px] bg-[#111111] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              List another
            </Link>
            <Link
              href={backHref}
              className="inline-flex h-10 items-center justify-center rounded-[12px] border border-black/15 bg-white px-4 text-[13px] font-medium text-[#141416] transition-colors hover:border-black/30 hover:bg-[#f4f4f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              Back to browse
            </Link>
          </div>
        </div>
      )}

      {/* Main 2-column Item Detail Layout */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left: 4:5 Real Photo */}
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

        {/* Right: Metadata, Deposit & Request CTA */}
        <div className="flex flex-col justify-between rounded-[24px] border border-black/10 bg-white p-6 sm:p-8 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-black/12 bg-[#FAFAFA] px-3 py-1 text-[12px] font-medium text-[#4b4c52]">
                {CATEGORY_LABEL_BY_SLUG[item.category]}
              </span>
              <span className="rounded-full border border-black/12 bg-[#FAFAFA] px-3 py-1 text-[12px] font-medium text-[#4b4c52]">
                {item.condition}
              </span>
              <span className="rounded-full border border-black/12 bg-[#FAFAFA] px-3 py-1 text-[12px] font-medium text-[#4b4c52]">
                {formatDistance(item.distance)} away
              </span>
            </div>

            <h1 className="mt-4 font-[family-name:var(--font-bricolage)] text-[30px] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#141416] sm:text-[40px]">
              {item.title}
              <span className="text-[#e81e1e]">.</span>
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-[14px] text-[#5c5d63]">
              <span>
                Listed by{" "}
                <strong className="font-semibold text-[#141416]">
                  {item.owner}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-[#141416]">
                <svg
                  aria-hidden="true"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="#e81e1e"
                >
                  <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                {item.rating.toFixed(1)} rating
              </span>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-4 rounded-[18px] border border-black/[0.08] bg-[#FAFAFA] p-5">
              <div>
                <span className="block text-[12px] font-medium text-[#6b6d75]">
                  Daily rate
                </span>
                <span className="mt-1 block text-[26px] font-bold tracking-[-0.02em] text-[#141416]">
                  ₹{item.price}
                  <span className="text-[14px] font-normal text-[#5c5d63]">
                    /day
                  </span>
                </span>
              </div>
              <div>
                <span className="block text-[12px] font-medium text-[#6b6d75]">
                  Refundable deposit
                </span>
                <span className="mt-1 block text-[26px] font-bold tracking-[-0.02em] text-[#141416]">
                  ₹{item.deposit.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-2.5 text-[14px] text-[#5c5d63]">
              <p>
                <strong className="font-medium text-[#141416]">
                  Availability:
                </strong>{" "}
                {availableToday
                  ? "Available for pickup today"
                  : "Available for upcoming dates"}
              </p>
              <p>
                <strong className="font-medium text-[#141416]">
                  Handover safety:
                </strong>{" "}
                Deposit agreed upfront and condition recorded in photos at pickup
                and return.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-black/[0.08] pt-6 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleRequestClick}
              className={`inline-flex h-12 flex-1 cursor-pointer items-center justify-center rounded-[14px] px-6 text-[15px] font-medium tracking-[-0.01em] text-white transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
                requested
                  ? "bg-[#e81e1e] hover:bg-[#b3261e]"
                  : "bg-[#111111] hover:bg-[#2a2a2a]"
              }`}
            >
              {requested ? "Request sent" : "Request"}
            </button>
            <Link
              href={backHref}
              className="inline-flex h-12 items-center justify-center rounded-[14px] border border-black/15 bg-white px-6 text-[14.5px] font-medium text-[#141416] transition-colors duration-150 hover:border-black/30 hover:bg-[#f4f4f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              Back to browse
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function findStaticItem(id: string): BrowseItem | null {
  return BROWSE_ITEMS.find((entry) => entry.id === id) ?? null;
}
