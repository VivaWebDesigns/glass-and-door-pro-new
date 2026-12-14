import { GLASS_MAPS_URL } from "@shared/glass-seo";
import { storage } from "../storage";

export const GLASS_COMPANY_ADDRESS = "6135 Park South Drive\nSuite 542\nCharlotte, NC 28210";
// Matches the Google Business Profile name exactly.
export const GLASS_COMPANY_NAME = "Glass & Door Pro";
const LEGACY_GLASS_COMPANY_NAME = "Glass and Door Pro";

const LEGACY_GLASS_COMPANY_ADDRESSES = new Set([
  "2341 Waverly Dr\nMonroe, NC 28112",
  "2341 Waverly Dr, Monroe, NC 28112",
]);

export async function ensureSystemBranding() {
  const [currentAddress, currentName, currentMapsUrl, currentSeo] = await Promise.all([
    storage.settings.getSetting("company_address"),
    storage.settings.getSetting("company_name"),
    storage.settings.getSetting("company_google_business_url"),
    storage.seoSettings.get(),
  ]);

  if (currentName === null || currentName.trim() === LEGACY_GLASS_COMPANY_NAME) {
    await storage.settings.upsertSetting("company_name", GLASS_COMPANY_NAME, "branding", false);
  }

  if (currentAddress === null || LEGACY_GLASS_COMPANY_ADDRESSES.has(currentAddress.trim())) {
    await storage.settings.upsertSetting(
      "company_address",
      GLASS_COMPANY_ADDRESS,
      "branding",
      false,
    );
  }

  if (currentMapsUrl?.trim() === "https://maps.app.goo.gl/ELmWfCJfcXkiqahA6") {
    await storage.settings.upsertSetting(
      "company_google_business_url",
      GLASS_MAPS_URL,
      "branding",
      false,
    );
  }

  if (currentSeo) {
    const updates = {
      ...(currentSeo.siteName === LEGACY_GLASS_COMPANY_NAME
        ? { siteName: GLASS_COMPANY_NAME }
        : {}),
      ...(currentSeo.organizationName === LEGACY_GLASS_COMPANY_NAME
        ? { organizationName: GLASS_COMPANY_NAME }
        : {}),
      ...(currentSeo.titleSuffix === ` | ${LEGACY_GLASS_COMPANY_NAME}`
        ? { titleSuffix: ` | ${GLASS_COMPANY_NAME}` }
        : {}),
      ...(currentSeo.defaultMetaDescription?.includes(LEGACY_GLASS_COMPANY_NAME)
        ? {
            defaultMetaDescription: currentSeo.defaultMetaDescription.replaceAll(
              LEGACY_GLASS_COMPANY_NAME,
              GLASS_COMPANY_NAME,
            ),
          }
        : {}),
    };

    if (Object.keys(updates).length > 0) {
      await storage.seoSettings.upsert(updates);
    }
  }
}
