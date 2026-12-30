import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { ItemDetailClient } from "@/components/ItemDetailClient";
import { BROWSE_ITEMS } from "@/data/items";

export const metadata: Metadata = {
  title: "Item details — Keeraya",
  description: "View item details, deposit, and request to borrow nearby.",
};

async function ItemDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Find the item on the server
  const initialItem =
    BROWSE_ITEMS.find((entry) => entry.id === id) ?? null;

  return (
    <ItemDetailClient
      itemId={id}
      initialItem={initialItem}
    />
  );
}

export default function ItemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#FAFAFA] text-[#141416]">
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-[1440px] px-8 pt-32 pb-16">
              <div className="h-[460px] w-full animate-pulse rounded-[24px] bg-[#ececef] motion-reduce:animate-none" />
            </div>
          }
        >
          <ItemDetailLoader params={params} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}