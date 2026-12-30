"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ADS } from "@/content/ads";

// Hands the words and pictures of an ad landing page (content/ads.ts, as edited in /admin) to its sections.
type Paid = typeof ADS.adsPaid;
type Social = typeof ADS.adsSocial;
type Shared = typeof ADS.adsShared;

const Page = createContext<Paid | Social | null>(null);
const Both = createContext<Shared | null>(null);

export function AdsText({
  page,
  shared,
  children,
}: {
  page: Paid | Social;
  shared: Shared;
  children: ReactNode;
}) {
  return (
    <Page.Provider value={page}>
      <Both.Provider value={shared}>{children}</Both.Provider>
    </Page.Provider>
  );
}

export const usePaid = () => useContext(Page) as Paid;
export const useSocial = () => useContext(Page) as Social;
export const useShared = () => useContext(Both) as Shared;
