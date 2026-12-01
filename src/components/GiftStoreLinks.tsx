"use client";

import { ArrowUpRight } from "lucide-react";
import type { GiftLike } from "@/lib/giftPresentation";
import {
  cleanGiftTitle,
  getGiftStoreLinks,
  getRawGiftTitle,
  inferGiftSearchQuery,
} from "@/lib/giftPresentation";

/** Every store button goes through /go so clicks are counted and affiliate links applied. */
function trackedHref(target: string, store: string, gift: string) {
  const params = new URLSearchParams({ url: target, store, gift, source: "hediye-bul" });
  return `/go?${params.toString()}`;
}

export default function GiftStoreLinks({ gift }: { gift: GiftLike }) {
  const cleanTitle = cleanGiftTitle(getRawGiftTitle(gift));
  const query = inferGiftSearchQuery(gift);
  const links = getGiftStoreLinks(gift);

  return (
    <div className="mt-5 rounded-[1.5rem] bg-white p-5 ring-1 ring-pink-100">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-pink-600">Mağazada ara</p>

      <h3 className="mt-2 font-display text-2xl font-normal text-[#2b1b1b]">{cleanTitle} için mağazalar</h3>

      <p className="mt-2 text-sm leading-6 text-[#6b4a4a]">
        <strong className="font-bold">“{query}”</strong> için ilgili koleksiyon veya arama sayfasını açar. Güncel
        fiyat, stok ve teslimat bilgisini mağazada kontrol et.
      </p>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {links.map((link) => (
          <a
            key={`${link.store}-${link.href}`}
            href={trackedHref(link.href, link.store, cleanTitle)}
            target="_blank"
            rel="sponsored nofollow noopener"
            className="group flex items-center justify-between gap-2 rounded-full bg-[#2b1b1b] px-5 py-3 text-sm font-bold text-white transition hover:bg-pink-600"
          >
            {link.label}
            <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        ))}
      </div>

      <p className="mt-4 text-xs leading-5 text-[#8a6a6a]">
        Bazı mağaza bağlantıları satış ortaklığı bağlantısıdır. Bu bağlantılardan yapılan alışverişlerden NeAlsam
        komisyon alabilir; ödediğin fiyat değişmez.
      </p>
    </div>
  );
}
