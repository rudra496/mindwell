import { verifiedCrisisHotlines } from "@/data/verified-crisis-hotlines";

/**
 * Single source of truth for the crisis numbers shown across the UI.
 *
 * MindWell's primary audience is Bangladesh, so the Bangladesh hotline is
 * shown FIRST everywhere, with the US/international line as a secondary.
 *
 * Numbers are resolved from `verifiedCrisisHotlines` so there is only ONE
 * place to update them. Keeping crisis numbers centralized prevents UI areas
 * from showing conflicting contact details, which is especially important in
 * a mental-health app.
 *
 * If real geolocation is added later, swap the "primary/secondary" selection
 * based on the visitor's locale; the underlying data stays the same.
 */

function findByOrg(countryCode: string, organization: string) {
  return verifiedCrisisHotlines.find(
    (h) => h.countryCode === countryCode && h.organization === organization,
  );
}

const bd = findByOrg("BD", "Kaan Pete Roi");
const bdNimh = findByOrg("BD", "National Mental Health Helpline (NIMH)");
const us = findByOrg("US", "988 Suicide & Crisis Lifeline");

/** Convert a local BD number like "09612-119911" into a dialable tel: link. */
function bdTel(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, "").replace(/^0/, "");
  return `tel:+880${digits}`;
}

/** Primary hotline — Bangladesh (the product's main audience). */
export const CRISIS_BANGLADESH = {
  country: "Bangladesh",
  organization: bd?.organization ?? "Kaan Pete Roi",
  phone: bd?.phone ?? "09612-119911",
  hours: bd?.hours ?? "Daily 3:00 PM–3:00 AM (no holidays)",
  tel: bdTel(bd?.phone ?? "09612-119911"),
} as const;

/** Secondary Bangladesh line (NIMH). */
export const CRISIS_BANGLADESH_NIMH = {
  organization: bdNimh?.organization ?? "National Mental Health Helpline (NIMH)",
  phone: bdNimh?.phone ?? "16789",
} as const;

/** International / US hotline (shown as the secondary line). */
export const CRISIS_US = {
  country: "United States",
  organization: us?.organization ?? "988 Suicide & Crisis Lifeline",
  phone: us?.phone ?? "988",
  tel: "tel:988",
} as const;

/** Emergency services numbers (not hotlines) — country-standard, well-known. */
export const EMERGENCY = {
  BD: "999",
  US: "911",
} as const;
