import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAllowedStoreUrl, withAffiliate } from "@/lib/affiliate";

export const dynamic = "force-dynamic";

function getSupabaseAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

const limit = (value: string | null, fallback: string, max = 200) =>
  (value || fallback).slice(0, max);

/**
 * Store click-through: records the click, then redirects to the store
 * (through the affiliate link when one is configured). Only known store
 * domains are allowed, so this can't be used as an open redirect.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);

  const targetUrl = url.searchParams.get("url");
  const giftTitle = limit(url.searchParams.get("gift"), "Bilinmeyen hediye");
  const storeName = limit(url.searchParams.get("store"), "Bilinmeyen mağaza", 80);
  const sourcePage = limit(url.searchParams.get("source"), "unknown", 80);

  if (!targetUrl || !isAllowedStoreUrl(targetUrl)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const destination = withAffiliate(targetUrl);

  const supabaseAdmin = getSupabaseAdmin();
  if (supabaseAdmin) {
    try {
      // A failed log must never block the visitor from reaching the store.
      await supabaseAdmin.from("store_clicks").insert({
        gift_title: giftTitle,
        store_name: storeName,
        target_url: targetUrl,
        source_page: sourcePage,
      });
    } catch (error) {
      console.error("store_clicks insert failed", error);
    }
  }

  const response = NextResponse.redirect(destination.url);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
