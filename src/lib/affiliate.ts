/**
 * Affiliate links (server-only).
 *
 * Store buttons send visitors to /go, which records the click and then
 * redirects through `withAffiliate`. Affiliate IDs live in the
 * AFFILIATE_RULES environment variable so they can be added or changed
 * in Vercel without touching code.
 *
 * AFFILIATE_RULES is JSON, keyed by store domain:
 *
 *   {
 *     "amazon.com.tr": "param:tag=nealsam-21",
 *     "trendyol.com": "https://network.example/deeplink?ulp={url}",
 *     "sephora.com.tr": "https://network.example/g/abc123/?ulp={url}"
 *   }
 *
 * - "param:key=value&key2=value2" appends query parameters to the store URL
 *   (Amazon Associates uses `tag`).
 * - Any other value is a deeplink template from an affiliate network
 *   (Admitad, ReklamAction, Gelirortakları…). `{url}` is replaced with the
 *   encoded store URL.
 */

/** Stores the site links to. Anything else is refused by /go. */
const STORE_DOMAINS = [
  "accessorize.com.tr", "altinbas.com", "amazon.com.tr", "atasay.com",
  "bathandbodyworks.com.tr", "beymen.com", "boyner.com.tr", "calvinklein.com",
  "dagi.com.tr", "damat.com.tr", "decathlon.com.tr", "dr.com.tr",
  "englishhome.com", "gratis.com", "hepsiburada.com", "ikea.com.tr",
  "jackjones.com.tr", "kahvedunyasi.com", "karaca.com", "kigili.com",
  "lacoste.com.tr", "lcwaikiki.com", "madamecoco.com", "mango.com", "mavi.com",
  "mediamarkt.com.tr", "mudo.com.tr", "penti.com", "pullandbear.com",
  "remzi.com.tr", "rossmann.com.tr", "sephora.com.tr", "sochic.com.tr",
  "starbucks.com.tr", "stradivarius.com", "swarovski.com", "tchibo.com.tr",
  "teknosa.com", "thebodyshop.com.tr", "tommy.com", "trendyol.com",
  "victoriassecret.com.tr", "watsons.com.tr", "yvesrocher.com.tr", "zara.com",
  "zarahome.com", "google.com",
];

type Rules = Record<string, string>;

function readRules(): Rules {
  const raw = process.env.AFFILIATE_RULES;
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(
        (entry): entry is [string, string] => typeof entry[1] === "string" && entry[1].trim() !== "",
      ),
    );
  } catch {
    console.error("AFFILIATE_RULES is not valid JSON; affiliate links are disabled.");
    return {};
  }
}

function hostMatches(hostname: string, domain: string) {
  const host = hostname.toLowerCase().replace(/^www\./, "");
  const target = domain.toLowerCase().replace(/^www\./, "");
  return host === target || host.endsWith(`.${target}`);
}

/** Only https links to known stores may be redirected to. */
export function isAllowedStoreUrl(value: string) {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  return STORE_DOMAINS.some((domain) => hostMatches(url.hostname, domain));
}

/** Wrap a store URL with the matching affiliate rule, or add UTM tags. */
export function withAffiliate(value: string): { url: string; affiliate: boolean } {
  const url = new URL(value);
  const rules = readRules();
  const match = Object.entries(rules).find(([domain]) => hostMatches(url.hostname, domain));

  if (!match) {
    url.searchParams.set("utm_source", "nealsam");
    url.searchParams.set("utm_medium", "referral");
    url.searchParams.set("utm_campaign", "hediye-bul");
    return { url: url.toString(), affiliate: false };
  }

  const rule = match[1].trim();

  if (rule.startsWith("param:")) {
    const params = new URLSearchParams(rule.slice("param:".length));
    params.forEach((paramValue, key) => url.searchParams.set(key, paramValue));
    return { url: url.toString(), affiliate: true };
  }

  if (rule.includes("{url}")) {
    try {
      const wrapped = rule.replace("{url}", encodeURIComponent(url.toString()));
      // Only follow templates that are themselves valid https URLs.
      if (new URL(wrapped).protocol === "https:") return { url: wrapped, affiliate: true };
    } catch {
      /* fall through to the plain store link */
    }
  }

  console.error(`Ignoring invalid affiliate rule for ${match[0]}`);
  return { url: url.toString(), affiliate: false };
}
