import React from "react";
import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { ListClient } from "@/components/ListClient";

export const metadata: Metadata = {
  title: "List an item — Keeraya",
  description: "List something you own on Keeraya so neighbours can borrow it.",
};

export default function ListPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#FAFAFA] text-[#141416]">
      <main
        className="flex-1"
        style={{
          backgroundColor: "#FAFAFA",
          backgroundImage:
            "linear-gradient(to right, rgba(0, 0, 0, 0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.032) 1px, transparent 1px)",
          backgroundSize: "68px 68px",
          backgroundPosition: "center top",
        }}
      >
        <ListClient />
      </main>
      <Footer />
    </div>
  );
}
