import { applyWindowDesign } from "@shared/glass-window-design";
import { GLASS_HOME_HERO_HEADING, SERVICES_HUB_HERO } from "@shared/glass-hero-heading";
import { GLASS_SHOWER_BENEFITS } from "@shared/glass-shower-benefits";
import {
  HOME_MOBILE_HERO_IMAGE,
  HOME_DESKTOP_HERO_IMAGE,
  SERVICES_HERO_IMAGE,
  SERVICES_HERO_ALT,
} from "@shared/glass-hero-images";
import { randomUUID } from "crypto";
import { storage } from "../storage";
import { normalizeSeoDescription } from "@shared/seo-description";
import { correctGlassSearchTitle } from "@shared/glass-search-snippets";
import {
  getGlassLocationSearchCopy,
  updateGlassLocationSearchContent,
} from "@shared/glass-location-search";
import { GLASS_HOMEPAGE_SERVICES_LAYOUT } from "@shared/glass-homepage-services";
import { putCallButtonFirst } from "@shared/glass-call-first";
import { GLASS_DOUG_PORTRAIT } from "@shared/glass-doug-portrait";
import { GLASS_SERVICE_HEROES, getGlassServiceHeroCtaProps } from "@shared/glass-service-heroes";
import { GLASS_SOUTHPARK_PROJECT_BLOCK } from "@shared/glass-southpark-project";
import {
  GLASS_CHARLOTTE_STOREFRONT_PROJECT_BLOCK,
  GLASS_COMMERCIAL_ENTRY_DOORS_PROJECT_BLOCK,
} from "@shared/glass-charlotte-storefront-project";
import { glassGoogleReviewDate } from "@shared/glass-review-dates";
import {
  getGlassServiceSeoOverride,
  isGlassLegalNoindexSlug,
  isGlassServicePageSlug,
} from "@shared/glass-seo";
import {
  GLASS_PRIMARY_SERVICE_AREA_LINKS_HTML,
  GLASS_PRIMARY_SERVICE_AREA_NAMES,
} from "@shared/glass-service-areas";
import {
  GLASS_NEW_GOOGLE_REVIEWS,
  GLASS_NEW_HOMEPAGE_REVIEWS,
  RETIRED_GLASS_GOOGLE_REVIEW_NAMES,
} from "@shared/glass-new-reviews";
import {
  GLASS_PRIVACY_POLICY_HTML,
  GLASS_PRIVACY_POLICY_LEGACY_MARKER,
} from "@shared/glass-privacy-policy";
import type { InsertCmsPage } from "@shared/schema";
import { applyQuoteCtaRefresh } from "@shared/glass-quote-cta";
import {
  addCityLandmarksToPage,
  buildCityShowerPageContent,
  CHARLOTTE_NEARBY_AREAS,
  CHARLOTTE_PREVIOUS_NEARBY_AREAS,
  getCityShowerPageCopy,
} from "@shared/glass-city-shower-pages";
import { mergeNewGalleryImages } from "@shared/glass-gallery-sync";
import { withRelatedServices } from "@shared/glass-related-services";
import { logger } from "../utils/logger";

function id() {
  return randomUUID();
}

function buildPrivacyPolicyContent() {
  return {
    blocks: [
      {
        id: id(),
        type: "section-header",
        props: {
          eyebrow: "Legal",
          title: "Privacy Policy",
          subtitle:
            "How Glass & Door Pro handles contact form details, service inquiries, cookies, analytics, and customer records.",
          alignment: "left",
          headingLevel: "h1",
        },
      },
      {
        id: id(),
        type: "rich-text",
        props: {
          alignment: "left",
          content: GLASS_PRIVACY_POLICY_HTML,
        },
      },
    ],
  };
}

function buildTermsOfServiceContent() {
  return {
    blocks: [
      {
        id: id(),
        type: "section-header",
        props: {
          eyebrow: "Legal",
          title: "Terms of Service",
          subtitle:
            "Website terms for Glass & Door Pro estimates, service information, third-party links, and use of site content.",
          alignment: "left",
          headingLevel: "h1",
        },
      },
      {
        id: id(),
        type: "rich-text",
        props: {
          alignment: "left",
          content:
            '<p><strong>Last updated:</strong> June 9, 2026</p><h2>1. About This Website</h2><p>This website is operated by Glass &amp; Door Pro, located at 6135 Park South Drive Suite 542, Charlotte, NC 28210. By accessing or using this website, you agree to these terms. If you do not agree, please do not use the site.</p><h2>2. Informational Purpose Only</h2><p>The content on this website, including service descriptions, pricing references, process descriptions, project photos, reviews, and any other information, is provided for general informational purposes only. Nothing on this website constitutes a binding estimate, quote, contract, warranty, or commitment to perform any service.</p><p>All project details, pricing, scope of work, scheduling, and warranty terms are established directly between Glass &amp; Door Pro and the customer through a separate estimate and service agreement process. No website content creates or modifies that agreement.</p><h2>3. Estimates and Service Agreements</h2><p>Submitting a contact form or requesting an estimate through this website does not create a service agreement or obligate Glass &amp; Door Pro to perform any work. A binding service agreement is formed only when both parties have agreed in writing to a specific scope of work, pricing, and terms.</p><p>Free estimates are offered as a courtesy and do not guarantee availability, pricing, or scheduling. Glass &amp; Door Pro reserves the right to decline any project at its discretion.</p><h2>4. Accuracy of Information</h2><p>Glass &amp; Door Pro makes reasonable efforts to keep the information on this website accurate and current. However, we do not warrant that all content is complete, accurate, or up to date at all times. Service offerings, product availability, hours, service areas, and other details may change. Confirm current information directly with Glass &amp; Door Pro before making decisions based on website content.</p><h2>5. Intellectual Property</h2><p>All content on this website, including text, photography, graphics, logos, and page structure, is the property of Glass &amp; Door Pro or is used with permission. You may not reproduce, distribute, republish, or use any content from this website for commercial purposes without express written permission from Glass &amp; Door Pro.</p><p>Customer reviews displayed on this website are reproduced with the understanding that they were submitted as public reviews. If you believe your content has been used in error, contact us and we will address it promptly.</p><h2>6. Third-Party Links</h2><p>This website may contain links to third-party websites, including Google Maps, Google Business Profile, manufacturer websites, review platforms, and other external services. These links are provided for convenience only. Glass &amp; Door Pro does not control third-party sites and is not responsible for their content, accuracy, or privacy practices. Accessing a third-party site from a link on our website is at your own risk. See our Privacy Policy for more information about how we handle information submitted through this website.</p><h2>7. Limitation of Liability</h2><p>To the fullest extent permitted by applicable law, Glass &amp; Door Pro and its owners, employees, contractors, and agents shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of this website or reliance on any information contained herein.</p><h2>8. Disclaimer of Warranties</h2><p>This website is provided "as is" without warranties of any kind, express or implied, including but not limited to warranties of merchantability, fitness for a particular purpose, or non-infringement. Glass &amp; Door Pro does not warrant that the website will be available without interruption or free from errors.</p><h2>9. Governing Law</h2><p>These terms are governed by the laws of the State of North Carolina, without regard to its conflict of law provisions. Any disputes arising from the use of this website shall be subject to the exclusive jurisdiction of the courts of Union County, North Carolina.</p><h2>10. Changes to These Terms</h2><p>Glass &amp; Door Pro reserves the right to update or modify these terms at any time without prior notice. The date at the top of this page reflects the most recent update. Continued use of the website after changes are posted constitutes acceptance of the updated terms.</p><h2>11. Contact</h2><p>Questions about these terms can be directed to Glass &amp; Door Pro:</p><p>Glass &amp; Door Pro<br>6135 Park South Drive<br>Suite 542<br>Charlotte, NC 28210<br><a href="tel:+17047716111">(704) 771-6111</a></p>',
        },
      },
    ],
  };
}

function buildDisclaimerContent() {
  return {
    blocks: [
      {
        id: id(),
        type: "section-header",
        props: {
          eyebrow: "Legal",
          title: "Disclaimer",
          subtitle:
            "Important context about website information, estimates, repair recommendations, warranty references, pricing, and commercial glass work.",
          alignment: "left",
          headingLevel: "h1",
        },
      },
      {
        id: id(),
        type: "rich-text",
        props: {
          alignment: "left",
          content:
            '<p><strong>Last updated:</strong> June 9, 2026</p><h2>General Information Only</h2><p>The content published on this website is provided for general informational purposes only. It describes the types of services Glass &amp; Door Pro typically offers and the general conditions under which those services are performed. It does not constitute professional advice, a formal assessment, or a recommendation specific to any individual property, window, glass unit, door, shower enclosure, commercial opening, or building condition.</p><h2>Conditions Vary by Property</h2><p>Glass, window, door, shower, and commercial glass recommendations depend heavily on the specific condition of the product, the installation, the surrounding structure, and factors that can only be assessed through an in-person inspection. Information on this website, including descriptions of repair versus replacement criteria, typical repair processes, and expected outcomes, reflects general experience and may not apply to your specific situation. No assessment or recommendation is valid without a direct evaluation by Glass &amp; Door Pro.</p><h2>Manufacturer Warranty Coverage</h2><p>References to manufacturer warranties, warranty service, product defects, or product eligibility on this website are general in nature. Warranty coverage for any specific product depends on the manufacturer&apos;s warranty terms, the product&apos;s eligibility, proof of purchase, installation documentation, the nature of the defect or failure, and other factors determined by the manufacturer. Glass &amp; Door Pro cannot confirm warranty coverage or eligibility without reviewing the product and documentation directly. Any manufacturer or product reference does not guarantee that a specific claim will be approved by the manufacturer. Contact Glass &amp; Door Pro for project-specific questions.</p><h2>Pricing and Availability</h2><p>Any pricing references, ranges, or cost comparisons on this website are general in nature and do not constitute a quote or estimate for any specific project. Actual pricing depends on product specifications, site conditions, measurements, finish selections, hardware, parts availability, access requirements, and other factors assessed at the time of the estimate. Availability of services, scheduling, and parts is subject to change without notice. See our Terms of Service for additional information about estimates and service agreements.</p><h2>Commercial Work</h2><p>Descriptions of commercial glass services on this website are general in nature. Commercial project scope, access requirements, permitting, insurance requirements, and applicable code standards vary significantly by property type, location, and jurisdiction. No description on this website should be relied upon as a complete characterization of what a commercial project will require.</p><h2>No Liability</h2><p>Glass &amp; Door Pro makes reasonable efforts to ensure the accuracy of information on this website but does not warrant that all content is current, complete, or error-free. Glass &amp; Door Pro and its owners, employees, contractors, and agents are not liable for any decisions made or actions taken in reliance on information published on this website.</p><h2>Contact</h2><p>If you have questions about a specific project or situation, contact us directly rather than relying on website content.</p><p>Glass &amp; Door Pro<br>6135 Park South Drive<br>Suite 542<br>Charlotte, NC 28210<br><a href="tel:+17047716111">(704) 771-6111</a></p>',
        },
      },
    ],
  };
}

const commercialDoorInstallationSlug = "services-commercial-door-installation";
const SYSTEM_RETIRED_PAGE_MARKERS = ["systemRetired", "isSystemRetired"];

// Location pages no longer end with an "Other Services in {city}" grid.
// Runs once per page so a section an admin adds back later is kept.
function isRelatedServicesSection(block: unknown) {
  if (!isRecord(block) || !isRecord(block.props)) return false;
  const title = typeof block.props.title === "string" ? block.props.title.trim() : "";
  return block.type === "cards-grid" && /^Other Services in /i.test(title);
}

// Service pages end with three related service cards before the closing CTA.
// Runs once per page so later admin edits to the section are kept.
export function restoreRelatedServices(
  slug: string,
  content: unknown,
): InsertCmsPage["content"] | null {
  if (!isRecord(content)) return null;
  const meta = isRecord(content._system) ? content._system : {};
  if (meta.relatedServicesRestored2026 === true) return null;
  const restored = withRelatedServices(slug, content, id);
  if (!restored) return null;
  return {
    ...restored,
    _system: { ...meta, relatedServicesRestored2026: true },
  } as InsertCmsPage["content"];
}

export function removeRelatedServiceSections(content: unknown): InsertCmsPage["content"] | null {
  if (!isRecord(content) || !Array.isArray(content.blocks)) return null;
  const meta = isRecord(content._system) ? content._system : {};
  if (meta.relatedServicesRemoved2026 === true) return null;
  const blocks = content.blocks.filter((block) => !isRelatedServicesSection(block));
  if (blocks.length === content.blocks.length) return null;
  return {
    ...content,
    blocks,
    _system: { ...meta, relatedServicesRemoved2026: true },
  } as InsertCmsPage["content"];
}

// Service pages list the towns in "Serving the Greater Charlotte Area" as plain
// text, without links to the location pages. Runs once per page.
const SERVICE_AREA_LINK_PATTERN = /<a\s[^>]*href="\/service-areas\/[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;

export function unlinkServiceAreaNames(content: unknown): InsertCmsPage["content"] | null {
  if (!isRecord(content) || !Array.isArray(content.blocks)) return null;
  const meta = isRecord(content._system) ? content._system : {};
  if (meta.serviceAreaNamesUnlinked2026 === true) return null;
  let changed = false;
  const blocks = content.blocks.map((block) => {
    if (!isRecord(block) || block.type !== "rich-text" || !isRecord(block.props)) return block;
    const { title, content: html } = block.props;
    if (typeof title !== "string" || !/^Serving the Greater Charlotte Area$/i.test(title.trim())) {
      return block;
    }
    if (typeof html !== "string") return block;
    const unlinked = html.replace(SERVICE_AREA_LINK_PATTERN, "$1");
    if (unlinked === html) return block;
    changed = true;
    return { ...block, props: { ...block.props, content: unlinked } };
  });
  if (!changed) return null;
  return {
    ...content,
    blocks,
    _system: { ...meta, serviceAreaNamesUnlinked2026: true },
  } as InsertCmsPage["content"];
}

// The homepage services section renders its grouped service lists from code,
// so the block keeps only its layout props.
function ensureHomepageServicesLayout(content: unknown) {
  if (!isRecord(content) || !Array.isArray(content.blocks)) return null;

  const serviceBlockIndex = content.blocks.findIndex(
    (block) =>
      isRecord(block) &&
      block.type === "cards-grid" &&
      isRecord(block.props) &&
      block.props.anchorId === "services",
  );
  if (serviceBlockIndex < 0) return null;

  const serviceBlock = content.blocks[serviceBlockIndex];
  if (!isRecord(serviceBlock) || !isRecord(serviceBlock.props)) return null;

  const serviceProps = serviceBlock.props;
  if (
    !("cards" in serviceProps) &&
    Object.entries(GLASS_HOMEPAGE_SERVICES_LAYOUT).every(
      ([key, value]) => serviceProps[key] === value,
    )
  ) {
    return null;
  }

  const { cards: _cards, ...props } = serviceProps;
  const blocks = [...content.blocks];
  blocks[serviceBlockIndex] = {
    ...serviceBlock,
    props: { ...props, ...GLASS_HOMEPAGE_SERVICES_LAYOUT },
  };

  return { ...content, blocks };
}

// Town pages' reviews blocks have no "reviews" anchor, so they match any testimonials block.
function ensureGoogleReviewItems(
  content: unknown,
  homepage: boolean,
  { anyTestimonialsBlock = false } = {},
) {
  if (!isRecord(content) || !Array.isArray(content.blocks)) return null;

  const testimonialIndex = content.blocks.findIndex(
    (block) =>
      isRecord(block) &&
      block.type === "testimonials" &&
      isRecord(block.props) &&
      (anyTestimonialsBlock || block.props.anchorId === "reviews"),
  );
  if (testimonialIndex < 0) return null;

  const testimonialBlock = content.blocks[testimonialIndex];
  if (!isRecord(testimonialBlock) || !isRecord(testimonialBlock.props)) return null;

  const currentItems = Array.isArray(testimonialBlock.props.items)
    ? testimonialBlock.props.items.filter(isRecord)
    : [];
  const featuredItems = homepage ? GLASS_NEW_HOMEPAGE_REVIEWS : GLASS_NEW_GOOGLE_REVIEWS;
  const featuredNames = new Set(featuredItems.map((item) => item.name));
  const retainedItems = currentItems
    .filter((item) => {
      const name = typeof item.name === "string" ? item.name : "";
      return !featuredNames.has(name) && !RETIRED_GLASS_GOOGLE_REVIEW_NAMES.has(name);
    })
    .map((item) => {
      const name = typeof item.name === "string" ? item.name : "";
      const reviewDate = glassGoogleReviewDate(name);
      return reviewDate && item.reviewDate !== reviewDate ? { ...item, reviewDate } : item;
    });
  const items = [...featuredItems, ...retainedItems];

  if (JSON.stringify(items) === JSON.stringify(currentItems)) return null;

  const blocks = [...content.blocks];
  blocks[testimonialIndex] = {
    ...testimonialBlock,
    props: {
      ...testimonialBlock.props,
      items,
    },
  };
  return { ...content, blocks };
}

// Reviews page layout: shorter hero, review grid with a Google rating line, and the homepage
// contact section at the end. Runs once; later editor changes are kept.
function applyReviewsGridLayout(content: unknown, homeContent: unknown) {
  if (!isRecord(content) || !Array.isArray(content.blocks)) return null;
  const meta = isRecord(content._system) ? content._system : {};
  if (meta.reviewsGridLayout2026 === true) return null;

  let blocks = content.blocks.map((block) => {
    if (!isRecord(block) || !isRecord(block.props)) return block;
    if (block.type === "hero" && block.props.variant === "glass-reviews") {
      return { ...block, props: { ...block.props, minHeight: "420" } };
    }
    if (block.type === "testimonials" && block.props.anchorId === "reviews") {
      return {
        ...block,
        props: {
          ...block.props,
          variant: "google-grid",
          ctaText: block.props.ctaText || "Read all reviews on Google",
          ctaLink: block.props.ctaLink || GLASS_GOOGLE_REVIEWS_URL,
        },
      };
    }
    return block;
  });

  const homeContact =
    isRecord(homeContent) && Array.isArray(homeContent.blocks)
      ? homeContent.blocks.find((block) => isRecord(block) && block.type === "contact-form")
      : undefined;
  if (
    isRecord(homeContact) &&
    !blocks.some((block) => isRecord(block) && block.type === "contact-form")
  ) {
    blocks = [...blocks, { ...homeContact, id: randomUUID() }];
  }

  return { ...content, blocks, _system: { ...meta, reviewsGridLayout2026: true } };
}

const GLASS_GOOGLE_REVIEWS_URL = "https://share.google/XGkNPblei2YGTC8FB";

// The homepage reviews carousel links to the full Reviews page unless an editor set a button.
function ensureHomepageReviewsLink(content: unknown) {
  if (!isRecord(content) || !Array.isArray(content.blocks)) return null;

  const index = content.blocks.findIndex(
    (block) =>
      isRecord(block) &&
      block.type === "testimonials" &&
      isRecord(block.props) &&
      block.props.anchorId === "reviews",
  );
  if (index < 0) return null;

  const block = content.blocks[index];
  if (!isRecord(block) || !isRecord(block.props) || block.props.ctaText) return null;

  const blocks = [...content.blocks];
  blocks[index] = {
    ...block,
    props: { ...block.props, ctaText: "See All Reviews", ctaLink: "/reviews" },
  };
  return { ...content, blocks };
}

const businessHoursReplacements = [
  ["7am - 6pm", "7am - 7pm"],
  ["7am – 6pm", "7am – 7pm"],
  ["7am–6pm", "7am–7pm"],
  ["7 AM to 6 PM", "7 AM to 7 PM"],
] as const;

const homepageContentReplacements = [
  [
    "Glass & Door Pro: Charlotte Glass, Door & Window Services",
    "Glass, Door & Window Services Across Greater Charlotte",
  ],
  [
    "Glass & Door Services Around Charlotte",
    "Glass, Door & Window Services Across Greater Charlotte",
  ],
  [
    "We've got your glass & door needs covered.",
    "Glass, Door & Window Services Across Greater Charlotte",
  ],
  [
    "From entry doors to patio doors, we options to enhance your home's security and style.",
    "From entry doors to patio doors, I install options to enhance your home's security and style.",
  ],
] as const;

const legacyHomepageSeoTitles = new Set([
  "Glass & Door Pro | Charlotte Glass, Door & Window Services",
  "Glass & Door Services in Charlotte NC",
  "Glass & Door Services in Charlotte, NC",
  "Glass & Door Services in Charlotte & Monroe, NC",
]);

const businessAddressReplacements = [
  [
    "2341 Waverly Dr<br>Monroe, NC 28112",
    "6135 Park South Drive<br>Suite 542<br>Charlotte, NC 28210",
  ],
  ["2341 Waverly Dr\nMonroe, NC 28112", "6135 Park South Drive\nSuite 542\nCharlotte, NC 28210"],
  ["2341 Waverly Dr, Monroe, NC 28112", "6135 Park South Drive Suite 542, Charlotte, NC 28210"],
] as const;

type TextReplacement = readonly [string, string];

const cityPositioningUpdates: Record<
  string,
  {
    seoDescription: string;
    legacySeoDescriptions: readonly string[];
    replacements: readonly TextReplacement[];
  }
> = {
  "areas-served-monroe-nc": {
    seoDescription:
      "Charlotte-based, owner-operated glass and door services for Monroe, NC. Frameless showers, windows, doors, repairs, and commercial glass. Call (704) 771-6111.",
    legacySeoDescriptions: [
      "Owner-operated glass and door services in Monroe, NC. Frameless showers, window installation, door installation and window repair by Doug.",
      "Monroe, NC's local glass and door company. Frameless showers, window installation, door installation, window repair, and commercial glass. Owner-operator with 15+ years of experience. Call (704) 771-6111.",
    ],
    replacements: [
      ["your Monroe-based owner-operator", "your Charlotte-based owner-operator"],
      [
        "Your Local Glass & Door Company in Monroe",
        "Charlotte-Based Glass & Door Service for Monroe",
      ],
      [
        "<p>Glass & Door Pro is based right here in Monroe. Doug Adams lives and works in Union County, and Monroe homeowners are some of our most valued clients — many have become repeat customers and personal friends.</p><p>Being local matters more than most people realize. When you call a Monroe-area company for a frameless shower install, you're not waiting for a Charlotte-based crew to fit you into a route. We answer the phone, get out for a quote quickly, and don't add a travel premium to Union County projects the way some competitors quietly do. We're also the only local glass and door specialist working Saturdays.</p><p>Whether you're remodeling a master bathroom in one of the newer subdivisions off Highway 74, repairing a foggy bedroom window in a 1990s home near Sun Valley, or replacing the entry door on a historic home near downtown Monroe, this is the kind of work I do every week.</p>",
        "<p>Glass & Door Pro is based in Charlotte and serves Monroe and the surrounding Union County communities regularly. Monroe homeowners are some of our most valued clients, and many have become repeat customers and personal referrals.</p><p>Doug handles every quote, measurement, and installation personally. Monroe is part of our normal service area, so there are no added travel premiums for Union County projects. Same-week and Saturday appointments are often available.</p><p>Whether you're remodeling a master bathroom in one of the newer subdivisions off Highway 74, repairing a foggy bedroom window in a 1990s home near Sun Valley, or replacing the entry door on a historic home near downtown Monroe, this is the kind of work I do every week.</p>",
      ],
      ["Truly Local", "Charlotte-Based, Serving Monroe"],
      [
        "Based in Monroe, not Charlotte. Faster response, no travel surcharges, and a genuine personal stake in our reputation around town.",
        "Monroe is a regular part of our Union County service area, with no travel surcharges and direct, owner-operated service from Doug.",
      ],
      [
        "Based in Monroe. Serving Union County, Charlotte, and surrounding areas.",
        "Based in Charlotte. Serving Monroe, Union County, and the greater Charlotte area.",
      ],
      ["Are you actually based in Monroe, NC?", "Do you still serve Monroe, NC?"],
      [
        "<p>Yes. Glass & Door Pro is based right here in Monroe. Doug lives and works in Union County, which means shorter response times for Monroe homeowners and a real local presence — not a Charlotte-based company driving an hour into Union County for a quote.</p>",
        "<p>Yes. Monroe remains a regular part of our service area. Doug works throughout Union County, including Monroe, and handles every quote and installation personally.</p>",
      ],
      [
        "Mon–Sat: 7am – 7pm | Based in Monroe, NC",
        "Mon–Sat: 7am – 7pm | Charlotte-based, serving Monroe and Union County",
      ],
    ],
  },
  "areas-served-charlotte-nc": {
    seoDescription:
      "Charlotte-based, owner-operated glass and door company serving Charlotte, NC. Frameless showers, windows, doors, repairs, and commercial glass. Call (704) 771-6111.",
    legacySeoDescriptions: [
      "Owner-operated glass and door services in Charlotte, NC. Frameless showers, window installation, door installation and window repair by Doug.",
      "Personal, owner-operated glass and door services for Charlotte, NC homeowners. Frameless showers, window installation, door installation, window repair, and commercial glass. 15+ years of experience. Call (704) 771-6111.",
    ],
    replacements: [
      [
        "Personal, owner-operated frameless shower doors, window and door installation, window repair, and commercial glass — for homeowners and businesses throughout Charlotte, NC.",
        "Charlotte-based, owner-operated frameless shower doors, window and door installation, window repair, and commercial glass.",
      ],
      [
        "Owner-Operated Glass & Door Service in Charlotte",
        "Your Charlotte-Based Glass & Door Company",
      ],
      ["Personal Service for Charlotte Homeowners", "Your Charlotte-Based Glass & Door Company"],
      [
        "<p>Charlotte has no shortage of glass and door companies — but most of them have something in common: when you call, you talk to a salesperson. When the crew shows up, they're subcontractors. When something needs follow-up, you're calling a 1-800 number.</p><p>Glass & Door Pro is different. I'm Doug — owner, operator, and the person who'll actually come measure your project, plan it with you, and install it myself. I've been doing this work in the greater Charlotte area for 15+ years, and the reason I keep getting referrals is simple: the person who quotes the job is the person who does the job.</p><p>We're based in Monroe, just 30-40 minutes from most Charlotte addresses, and the greater Charlotte metro is our primary service area. Whether you're remodeling a master bathroom in SouthPark, replacing a foggy bedroom window in NoDa, or putting a new entry door on a craftsman bungalow in Dilworth, this is the work I do every week.</p>",
        "<p>Glass & Door Pro is based in South Charlotte, with a business address at 6135 Park South Drive, Suite 542, Charlotte, NC 28210. Charlotte and the surrounding metro are our primary service area.</p><p>I'm Doug — owner, operator, and the person who'll actually come measure your project, plan it with you, and install it myself. I've been doing this work in the greater Charlotte area for 15+ years, and the reason I keep getting referrals is simple: the person who quotes the job is the person who does the job.</p><p>Whether you're remodeling a master bathroom in SouthPark, replacing a foggy bedroom window in NoDa, or putting a new entry door on a craftsman bungalow in Dilworth, this is the work I do every week. Saturday appointments are available.</p>",
      ],
      [
        "Based in Monroe. Serving Charlotte and surrounding areas.",
        "Based in Charlotte. Serving the greater Charlotte metro and surrounding areas.",
      ],
      [
        "Do you actually come into Charlotte, or do you stay in Union County?",
        "Where is Glass & Door Pro based?",
      ],
      [
        "<p>We work throughout Charlotte regularly. Glass & Door Pro is based in Monroe, but the greater Charlotte metro is our primary service area. We have clients across South Charlotte, Ballantyne, SouthPark, Myers Park, Dilworth, Cotswold, and most other Charlotte neighborhoods. We're typically less than 40 minutes from any Charlotte address.</p>",
        "<p>Glass & Door Pro is based in South Charlotte at 6135 Park South Drive, Suite 542, Charlotte, NC 28210. Charlotte and the greater Charlotte metro are our primary service area, including South Charlotte, Ballantyne, SouthPark, Myers Park, Dilworth, Cotswold, and surrounding neighborhoods.</p>",
      ],
      [
        "Why would I choose a Monroe-based company over a Charlotte-based one?",
        "Why choose Glass & Door Pro over a larger Charlotte glass company?",
      ],
      [
        "<p>Three reasons most clients tell us. First, Doug personally handles every project — no sales reps, no subcontracted crews. Second, our pricing tends to be more competitive than the larger Charlotte shops because our overhead is lower. Third, Saturday availability — we work Monday through Saturday. The Monroe location is only a disadvantage if you assume we don't actually work in Charlotte, which we do, every week.</p>",
        "<p>Three reasons most clients tell us. First, Doug personally handles every project — no sales reps, no subcontracted crews. Second, our pricing tends to be more competitive than larger shops because our overhead is lower. Third, Saturday availability — we work Monday through Saturday.</p>",
      ],
      [
        "Mon–Sat: 7am – 7pm | Serving the greater Charlotte metro",
        "Mon–Sat: 7am – 7pm | Based in South Charlotte",
      ],
    ],
  },
};

// Live CMS text that still carried the retired Monroe home base or a merged
// "Based in Charlotte" paragraph, corrected to match the seed.
const locationCopyCorrections: Record<string, readonly TextReplacement[]> = {
  "service-areas-pineville": [
    [
      "Do you serve Pineville from Monroe — isn't that far?",
      "Do you serve Pineville from Charlotte?",
    ],
    [
      "<p>Not at all. Pineville is on the south side of Charlotte and Monroe is on the southeast — it's a straightforward drive and a regular part of our service area. No travel fees for Pineville and no difference in scheduling compared to any other area we serve.</p>",
      "<p>Yes. Pineville is on the south side of Charlotte and is a regular part of our service area. No travel fees for Pineville and no difference in scheduling compared to any other area we serve.</p>",
    ],
  ],
  "service-areas-stallings": [
    [
      "Do you serve Stallings, or is it too far from Monroe?",
      "Do you serve Stallings, or is it too far from Charlotte?",
    ],
    [
      "<p>Stallings is one of our most regular service areas — it's right next door to Monroe and Indian Trail, and we're out there multiple times a week. No travel fees, no minimum project size for the area.</p>",
      "<p>Stallings is one of our most regular Union County service areas, and we're out there often. No travel fees, no minimum project size for the area.</p>",
    ],
    [
      " Based in Charlotte. Serving Stallings, Union County, Charlotte, and surrounding areas. Saturday appointments available.</p>",
      "</p><p>Based in Charlotte. Serving Stallings, Union County, Charlotte, and surrounding areas. Saturday appointments available.</p>",
    ],
  ],
  "service-areas-indian-trail": [
    [
      " Based in Charlotte. Serving Indian Trail, Union County, Charlotte, and surrounding areas. Saturday appointments available.Saturday appointments available.</p>",
      "</p><p>Based in Charlotte. Serving Indian Trail, Union County, Charlotte, and surrounding areas. Saturday appointments available.</p>",
    ],
  ],
  "service-areas-weddington": [
    ["Weddington is a short drive from Monroe,", "Weddington is a short drive from Charlotte,"],
  ],
};

const stateNames: Record<string, string> = { NC: "North Carolina", SC: "South Carolina" };

// Older location hero alt text predates the shower-door positioning copy.
function getLocationHeroAltReplacement(slug: string): TextReplacement | null {
  const copy = getGlassLocationSearchCopy(slug);
  if (!copy) return null;
  const [city, state] = copy.place.split(", ");
  return [`Glass and door service area in ${city}, ${stateNames[state]}`, copy.heading];
}

const homeHeroImageAlt =
  "Frameless glass shower installed by Glass & Door Pro in the Charlotte, NC area";

function ensureHomeHeroDefaults(content: unknown) {
  if (!isRecord(content) || !Array.isArray(content.blocks)) return null;
  const heroIndex = content.blocks.findIndex((block) => isRecord(block) && block.type === "hero");
  const heroBlock = content.blocks[heroIndex];
  if (!isRecord(heroBlock) || !isRecord(heroBlock.props)) {
    return null;
  }

  const props = { ...heroBlock.props };
  const systemMeta = isRecord(content._system) ? content._system : {};
  const migrateHeading =
    props.variant === "glass-home" && systemMeta.homeHeroCmsHeading2026 !== true;
  if (migrateHeading) {
    props.locationHeading = GLASS_HOME_HERO_HEADING.location;
    props.heading = GLASS_HOME_HERO_HEADING.firstLine;
    props.accentHeading = GLASS_HOME_HERO_HEADING.secondLine;
  }
  if (props.videoBackgroundUrl === "/videos/glass-door-pro/hero-video.mp4") {
    props.videoBackgroundUrl = "";
    props.backgroundImageUrl = HOME_DESKTOP_HERO_IMAGE;
    props.backgroundImageAlt = "White brick home with black-framed windows and a glass entry door";
  }
  if (
    props.backgroundImageUrl === HOME_MOBILE_HERO_IMAGE ||
    props.backgroundImageUrl === "/images/glass-door-pro/home-exterior-desktop.webp"
  ) {
    props.backgroundImageUrl = HOME_DESKTOP_HERO_IMAGE;
  }
  if (!props.backgroundImageAlt) props.backgroundImageAlt = homeHeroImageAlt;
  // Migrate the original homepage overlay while preserving later CMS customization.
  if (props.overlayColor === "#0f172a" && props.overlayOpacity === 50) {
    props.overlayColor = "#000000";
    props.overlayOpacity = 28;
  }
  if (!migrateHeading && JSON.stringify(props) === JSON.stringify(heroBlock.props)) return null;

  const blocks = [...content.blocks];
  blocks[heroIndex] = {
    ...heroBlock,
    props,
  };
  return {
    ...content,
    blocks,
    ...(migrateHeading ? { _system: { ...systemMeta, homeHeroCmsHeading2026: true } } : {}),
  };
}

// Puts the call button first on every hero and CTA block once per page. The
// _system marker keeps later admin changes to button order.
function applyCallFirstButtons(content: unknown) {
  if (!isRecord(content) || !Array.isArray(content.blocks)) return null;

  const systemMeta = isRecord(content._system) ? content._system : {};
  if (systemMeta.callFirstButtons2026 === true) return null;
  if (
    !content.blocks.some((block) => isRecord(block) && ["hero", "cta"].includes(String(block.type)))
  ) {
    return null;
  }

  const blocks = content.blocks.map((block) => {
    if (!isRecord(block) || typeof block.type !== "string" || !isRecord(block.props)) return block;
    const props = putCallButtonFirst(block.type, block.props);
    return props === block.props ? block : { ...block, props };
  });

  return { ...content, blocks, _system: { ...systemMeta, callFirstButtons2026: true } };
}

// The Google Business Profile name is "Glass & Door Pro"; stored copy from the
// spelled-out period is converted before the other text corrections run.
const brandNameReplacements: readonly TextReplacement[] = [
  ["Glass and Door Pro", "Glass & Door Pro"],
];

const legacyMonroeBaseReplacements: readonly TextReplacement[] = [
  ["Monroe-Based, Truly Local", "Charlotte-Based, Union County Service"],
  ["Charlotte-Based, Truly Local", "Charlotte-Based, Union County Service"],
  ["Truly Local", "Charlotte-Based, Regular Stallings Service"],
  ["Monroe-Based, Genuinely Local", "Charlotte-Based, Regular Local Service"],
  ["Charlotte-Based, Genuinely Local", "Charlotte-Based, Regular Local Service"],
  ["Monroe-Based, Short Drive Away", "Charlotte-Based, Regular Indian Land Service"],
  ["Charlotte-Based, Short Drive Away", "Charlotte-Based, Regular Indian Land Service"],
  ["Monroe-Based, Right Across the Border", "Charlotte-Based, Regular Fort Mill Service"],
  ["Charlotte-Based, Right Across the Border", "Charlotte-Based, Regular Fort Mill Service"],
  [
    "<p>Indian Trail has grown fast — and with that growth comes a lot of homeowners upgrading aging houses, finishing bathrooms that were never quite done, and putting real money into properties that now sit at real values. The glass and door work that gets done in Indian Trail reflects that — more frameless shower enclosures, more window replacements in homes from the late 90s and early 2000s, more entry door upgrades as people put finishing touches on homes they plan to stay in.</p><p>Glass & Door Pro is based in Monroe, which means Indian Trail is right in our backyard. Doug handles every project personally — there's no subcontractor showing up, no crew you haven't met. When you call for a quote, you're talking to the person who will measure the job and install the work. That's a different experience than calling a franchise and getting whoever is available.</p><p>Whether you're adding a frameless glass enclosure to a master bath remodel, replacing foggy windows in a guest room, or installing a new entry door before a home sale, the process starts with a clear quote and ends with work you're happy with. Saturday appointments are available for homeowners who can't take a weekday off.</p>",
    "<p>Indian Trail has grown fast — and with that growth comes a lot of homeowners upgrading aging houses, finishing bathrooms that were never quite done, and putting real money into properties that now sit at real values. The glass and door work that gets done in Indian Trail reflects that — more frameless shower enclosures, more window replacements in homes from the late 90s and early 2000s, more entry door upgrades as people put finishing touches on homes they plan to stay in.</p><p>Glass & Door Pro is based in Charlotte and serves Indian Trail regularly. Doug handles every project personally — there's no subcontractor showing up, no crew you haven't met. When you call for a quote, you're talking to the person who will measure the job and install the work. That's a different experience than calling a franchise and getting whoever is available.</p><p>Whether you're adding a frameless glass enclosure to a master bath remodel, replacing foggy windows in a guest room, or installing a new entry door before a home sale, the process starts with a clear quote and ends with work you're happy with. Saturday appointments are available for homeowners who can't take a weekday off.</p>",
  ],
  [
    "We're not a Charlotte company that occasionally drives to Union County. Glass & Door Pro is based in Monroe and Indian Trail is one of our most consistent service areas.",
    "Glass & Door Pro is based in Charlotte, and Indian Trail is one of our most consistent Union County service areas.",
  ],
  [
    "Are you actually based near Indian Trail, or do you come from Charlotte?",
    "Do you serve Indian Trail from Charlotte?",
  ],
  [
    "<p>Glass & Door Pro is based in Monroe, NC — which puts us right in Indian Trail's backyard. We work in Indian Trail regularly and don't charge travel fees for Union County service areas. When you call, you're getting a local company, not a Charlotte franchise routing work to whoever is closest.</p>",
    "<p>Yes. Glass & Door Pro is based in Charlotte and works in Indian Trail regularly. We don't charge travel fees for Union County service areas, and every project is handled directly by Doug.</p>",
  ],
  [
    "Based in Monroe, we're closer to Stallings than most Charlotte-based glass companies. No travel surcharges, no scheduling delays because we're booked out across the metro.",
    "Stallings is a regular part of our service area, with no travel surcharges and straightforward scheduling from our Charlotte home base.",
  ],
  [
    "We're not a large Charlotte operation that services Union County when it's convenient. Monroe is home base, and Wesley Chapel is right in our regular service rotation.",
    "We're not a large operation routing you to whoever is available. Charlotte is home base, and Wesley Chapel is right in our regular service rotation.",
  ],
  [
    "<p>Wesley Chapel is a regular part of our schedule — we're out there multiple times a week. Based in Monroe, we cover all of Union County without travel fees or minimum project requirements.</p>",
    "<p>Wesley Chapel is a regular part of our schedule. From our Charlotte home base, we serve Union County without travel fees or minimum project requirements.</p>",
  ],
  [
    "We're based right next door in Monroe. Waxhaw is a regular part of our weekly schedule, not an occasional out-of-area trip.",
    "Waxhaw is a regular part of our weekly schedule from our Charlotte home base, not an occasional out-of-area trip.",
  ],
  [
    "Do you serve Matthews even though you're based in Monroe?",
    "Do you serve Matthews from Charlotte?",
  ],
  [
    "<p>Yes. Matthews is a regular part of our service area — we're out there consistently and don't add travel fees for Mecklenburg County locations. Monroe is close enough that Matthews is a short drive, and we schedule Matthews visits the same way as any other area.</p>",
    "<p>Yes. Matthews is a regular part of our service area from our Charlotte home base. We work there consistently and don't add travel fees for Mecklenburg County locations.</p>",
  ],
  [
    "Monroe is right across the border from Indian Land. We're closer to many Indian Land neighborhoods than most Charlotte-based glass companies.",
    "Indian Land is a regular part of our service area from our South Charlotte home base, with no additional location fees.",
  ],
  [
    "We're closer to Fort Mill than most Charlotte glass companies. Monroe is just across the state line, and Fort Mill is a regular part of our weekly schedule.",
    "Fort Mill is a regular part of our weekly schedule from our South Charlotte home base, with no additional location fees.",
  ],
  ["Monroe is home base", "Charlotte is home base"],
  ["Monroe-Based", "Charlotte-Based"],
  ["Monroe-based", "Charlotte-based"],
  ["based in Monroe, NC", "based in Charlotte, NC"],
  ["Based in Monroe, NC", "Based in Charlotte, NC"],
  ["based in Monroe", "based in Charlotte"],
  ["Based in Monroe", "Based in Charlotte"],
];

function replaceStoredStrings(value: unknown, replacements: readonly TextReplacement[]): unknown {
  if (typeof value === "string") {
    return replacements.reduce(
      (text, [currentValue, newValue]) => text.replaceAll(currentValue, newValue),
      value,
    );
  }

  if (Array.isArray(value)) {
    let changed = false;
    const next = value.map((item) => {
      const updated = replaceStoredStrings(item, replacements);
      if (updated !== item) changed = true;
      return updated;
    });
    return changed ? next : value;
  }

  if (isRecord(value)) {
    let changed = false;
    const next = Object.fromEntries(
      Object.entries(value).map(([key, item]) => {
        const updated = replaceStoredStrings(item, replacements);
        if (updated !== item) changed = true;
        return [key, updated];
      }),
    );
    return changed ? next : value;
  }

  return value;
}

function updateStoredBusinessDetails(value: unknown): unknown {
  return replaceStoredStrings(value, [
    ...businessHoursReplacements,
    ...businessAddressReplacements,
  ]);
}

// Migrate only previously published complete link lists, preserving
// surrounding copy and any independently edited/custom lists.
const legacyServiceAreaListReplacements: TextReplacement[] = [
  [
    "Charlotte",
    "Pineville",
    "Matthews",
    "Weddington",
    "Indian Trail",
    "Wesley Chapel",
    "Stallings",
    "Fort Mill",
    "Indian Land",
  ],
  [
    "Charlotte",
    "Monroe",
    "Indian Trail",
    "Stallings",
    "Wesley Chapel",
    "Waxhaw",
    "Matthews",
    "Weddington",
    "Pineville",
    "Fort Mill",
    "Indian Land",
  ],
  [
    "Charlotte",
    "Matthews",
    "Indian Trail",
    "Monroe",
    "Waxhaw",
    "Fort Mill",
    "Indian Land",
    "Pineville",
    "Weddington",
    "Wesley Chapel",
    "Stallings",
  ],
].map((labels) => [
  labels
    .map(
      (label) =>
        `<a href="/service-areas/${label.toLowerCase().replaceAll(" ", "-")}">${label}</a>`,
    )
    .join(", "),
  GLASS_PRIMARY_SERVICE_AREA_LINKS_HTML,
]);

const legacyPlainServiceAreaListReplacements: TextReplacement[] = [
  "Charlotte, Pineville, Matthews, Weddington, Indian Trail, Wesley Chapel, Stallings, Fort Mill, Indian Land",
  "Charlotte, Monroe, Indian Trail, Stallings, Wesley Chapel, Waxhaw, Matthews, Weddington, Indian Land, Fort Mill, Pineville",
  "Charlotte, Monroe, Indian Trail, Stallings, Wesley Chapel, Waxhaw, Matthews, Weddington, Pineville, Fort Mill, Indian Land",
  "Charlotte, Monroe, Indian Trail, Matthews, Waxhaw",
  "Monroe, Charlotte, Indian Trail, Matthews, Waxhaw",
  "Charlotte, Monroe, Indian Trail",
].map((list) => [list, GLASS_PRIMARY_SERVICE_AREA_NAMES]);

// Applies the approved service hero copy and call-first CTA order once. The
// _system marker keeps later admin edits to these fields from being replaced.
function applyServiceHeroRefresh(slug: string, content: unknown) {
  const hero = GLASS_SERVICE_HEROES[slug];
  if (!hero || !isRecord(content) || !Array.isArray(content.blocks)) return null;

  const systemMeta = isRecord(content._system) ? content._system : {};

  const heroIndex = content.blocks.findIndex((block) => isRecord(block) && block.type === "hero");
  const heroBlock = content.blocks[heroIndex];
  if (!isRecord(heroBlock) || !isRecord(heroBlock.props)) return null;

  // Refresh only the previously approved descriptions; preserve subsequent editor changes.
  if (systemMeta.serviceHeroLocation2026 === true) {
    const previousDescriptions = new Set([
      "<p>Custom glass shower doors and enclosures, measured and installed to fit your bathroom.</p>",
      "<p>Entry, patio, and storm doors installed for a secure fit and reliable weather protection.</p>",
      "<p>Repair foggy glass, cracked panes, broken seals, and stuck sashes—often without replacing the whole window.</p>",
      "<p>Aluminum framing, glass panels, and storefront doors installed for new construction, buildouts, and renovations.</p>",
    ]);
    if (!previousDescriptions.has(String(heroBlock.props.subheading))) return null;
    const blocks = [...content.blocks];
    blocks[heroIndex] = {
      ...heroBlock,
      props: { ...heroBlock.props, subheading: `<p>${hero.subheading}</p>` },
    };
    return { ...content, blocks };
  }

  const blocks = [...content.blocks];
  blocks[heroIndex] = {
    ...heroBlock,
    props: {
      ...heroBlock.props,
      ...(hero.heading ? { heading: hero.heading } : {}),
      locationHeading: "Greater Charlotte",
      subheading: `<p>${hero.subheading}</p>`,
      ...getGlassServiceHeroCtaProps(hero.quoteText),
    },
  };

  return {
    ...content,
    blocks,
    _system: { ...systemMeta, serviceHeroCallFirst2026: true, serviceHeroLocation2026: true },
  };
}

const commercialServiceIntroLinks: Record<string, { title: string; href: string; copy: string }> = {
  "services-commercial-door-replacement-repair": {
    title: "Commercial Door Problems Don't Wait — Neither Should the Fix",
    href: "/services/commercial-storefront-glass-replacement-repair",
    copy: 'If the damage is in a fixed glass panel beside the door, see our <a href="/services/commercial-storefront-glass-replacement-repair">storefront glass repair and replacement</a> service.',
  },
  "services-commercial-storefront-glass-installation": {
    title: "Storefront Glass Installation That Stays on Your Timeline",
    href: "/services/commercial-storefront-glass-replacement-repair",
    copy: 'If you only need to replace a broken or cracked panel in an existing storefront, see our <a href="/services/commercial-storefront-glass-replacement-repair">storefront glass repair and replacement</a> service.',
  },
  "services-commercial-storefront-glass-replacement-repair": {
    title: "When Your Storefront Glass Goes Down, You Need Fast and Reliable",
    href: "/services/commercial-storefront-glass-installation",
    copy: 'Planning a new storefront or tenant buildout? See our <a href="/services/commercial-storefront-glass-installation">storefront glass installation</a> service for complete framing, glass, and entrances.',
  },
};

// Add an early path to the relevant service once, leaving later CMS edits in place.
function addCommercialServiceIntroLink(slug: string, content: unknown) {
  const link = commercialServiceIntroLinks[slug];
  if (!link || !isRecord(content) || !Array.isArray(content.blocks)) return null;
  const meta = isRecord(content._system) ? content._system : {};
  if (meta.commercialServiceIntroLink2026 === true) return null;

  const blocks = [...content.blocks];
  const index = blocks.findIndex(
    (block) =>
      isRecord(block) &&
      block.type === "rich-text" &&
      isRecord(block.props) &&
      block.props.title === link.title,
  );
  const intro = blocks[index];
  if (!isRecord(intro) || !isRecord(intro.props) || typeof intro.props.content !== "string") {
    return null;
  }
  if (!intro.props.content.includes(link.href)) {
    blocks[index] = {
      ...intro,
      props: { ...intro.props, content: `${intro.props.content}<p>${link.copy}</p>` },
    };
  }
  return { ...content, blocks, _system: { ...meta, commercialServiceIntroLink2026: true } };
}

// Use the homepage family photo for new and existing Meet Doug Adams sections,
// preserving the location page's copy and other section settings.
function addDougPortraitToLocationPage(slug: string, content: unknown) {
  if (!getGlassLocationSearchCopy(slug)) return null;
  if (!isRecord(content) || !Array.isArray(content.blocks)) return null;

  let changed = false;
  const blocks = content.blocks.map((block) => {
    if (
      !isRecord(block) ||
      (block.type !== "rich-text" && block.type !== "text-image") ||
      !isRecord(block.props) ||
      block.props.title !== "Meet Doug Adams"
    ) {
      return block;
    }
    const { content: body, ...props } = block.props;
    const updatedBlock = {
      ...block,
      type: "text-image",
      props: {
        ...(block.type === "rich-text" ? { ...props, body, imagePosition: "left" } : block.props),
        imageUrl: GLASS_DOUG_PORTRAIT.url,
        imageAlt: GLASS_DOUG_PORTRAIT.alt,
        mobileImagePositionX: GLASS_DOUG_PORTRAIT.positionX,
        mobileImagePositionY: GLASS_DOUG_PORTRAIT.positionY,
      },
    };
    if (JSON.stringify(updatedBlock) === JSON.stringify(block)) return block;
    changed = true;
    return updatedBlock;
  });

  return changed ? { ...content, blocks } : null;
}

async function normalizeStoredCmsPages() {
  const pages = await storage.cmsPages.getAllPages();

  await Promise.all(
    pages.map(async (page) => {
      const updates: {
        title?: string;
        seoTitle?: string;
        seoDescription?: string | null;
        seoKeywords?: string | null;
        ogImageUrl?: string | null;
        content?: InsertCmsPage["content"];
        noindex?: boolean;
        updatedBy?: string | null;
      } = {};
      const brandedContent = replaceStoredStrings(page.content, brandNameReplacements);
      if (brandedContent !== page.content) {
        updates.content = brandedContent as InsertCmsPage["content"];
      }
      for (const field of ["title", "seoTitle", "seoDescription", "seoKeywords"] as const) {
        const branded = replaceStoredStrings(page[field], brandNameReplacements);
        if (branded !== page[field]) updates[field] = branded as string;
      }

      const correctedTitle = correctGlassSearchTitle(page.slug, updates.seoTitle ?? page.seoTitle);
      if (correctedTitle && correctedTitle !== page.seoTitle) {
        updates.seoTitle = correctedTitle;
      }
      const normalized = normalizeSeoDescription(updates.seoDescription ?? page.seoDescription);
      if (normalized !== page.seoDescription) {
        updates.seoDescription = normalized;
      }

      if (isGlassLegalNoindexSlug(page.slug) && page.noindex !== true) {
        updates.noindex = true;
      }

      if (page.slug === "home") {
        const homeContent = updates.content ?? page.content;
        if (isRecord(homeContent) && Array.isArray(homeContent.blocks)) {
          const blocks = homeContent.blocks.filter(
            (block) =>
              !(
                isRecord(block) &&
                block.type === "image-block" &&
                isRecord(block.props) &&
                block.props.imageUrl === "/images/glass-door-pro/gallery-door2-1280w.webp"
              ),
          );
          if (blocks.length !== homeContent.blocks.length) {
            updates.content = { ...homeContent, blocks } as InsertCmsPage["content"];
          }
        }

        if (page.seoTitle && legacyHomepageSeoTitles.has(page.seoTitle)) {
          updates.seoTitle = "Windows, Doors & Frameless Showers in Charlotte, NC | Glass & Door Pro";
        }

        const content = ensureHomepageServicesLayout(updates.content ?? page.content);
        if (content) updates.content = content as InsertCmsPage["content"];

        const contentWithReviews = ensureGoogleReviewItems(updates.content ?? page.content, true);
        if (contentWithReviews) updates.content = contentWithReviews as InsertCmsPage["content"];

        const contentWithReviewsLink = ensureHomepageReviewsLink(updates.content ?? page.content);
        if (contentWithReviewsLink) {
          updates.content = contentWithReviewsLink as InsertCmsPage["content"];
        }

        const contentWithHomepageCorrections = replaceStoredStrings(
          updates.content ?? page.content,
          homepageContentReplacements,
        );
        if (contentWithHomepageCorrections !== (updates.content ?? page.content)) {
          updates.content = contentWithHomepageCorrections as InsertCmsPage["content"];
        }
      }

      if (page.slug === "gallery") {
        // New gallery photo batches land on deploy; a page without image grids is left alone.
        try {
          const merged = mergeNewGalleryImages(updates.content ?? page.content);
          if (
            merged.addedImages +
              merged.replacedImages +
              merged.removedImages +
              merged.movedImages +
              merged.updatedCounts >
            0
          ) {
            updates.content = merged.content as InsertCmsPage["content"];
          }
        } catch (error) {
          logger.app.warn("Skipped gallery photo sync", {
            error: error instanceof Error ? error.message : String(error),
          });
        }
      }

      if (page.slug === "reviews") {
        const content = ensureGoogleReviewItems(updates.content ?? page.content, false);
        if (content) updates.content = content as InsertCmsPage["content"];

        const homeContent = pages.find((candidate) => candidate.slug === "home")?.content;
        const layout = applyReviewsGridLayout(updates.content ?? page.content, homeContent);
        if (layout) updates.content = layout as InsertCmsPage["content"];
      }

      if (
        page.slug === "privacy-policy" &&
        JSON.stringify(page.content).includes(GLASS_PRIVACY_POLICY_LEGACY_MARKER)
      ) {
        updates.content = buildPrivacyPolicyContent();
      }

      const cityPositioningUpdate = cityPositioningUpdates[page.slug];
      if (cityPositioningUpdate) {
        const currentSeoDescription = updates.seoDescription ?? page.seoDescription;
        if (
          currentSeoDescription &&
          cityPositioningUpdate.legacySeoDescriptions.includes(currentSeoDescription)
        ) {
          updates.seoDescription = cityPositioningUpdate.seoDescription;
        }

        const positionedContent = replaceStoredStrings(
          updates.content ?? page.content,
          cityPositioningUpdate.replacements,
        );
        if (positionedContent !== (updates.content ?? page.content)) {
          updates.content = positionedContent as InsertCmsPage["content"];
        }
      }

      const contentWithServiceHero = applyServiceHeroRefresh(
        page.slug,
        updates.content ?? page.content,
      );
      if (contentWithServiceHero) {
        updates.content = contentWithServiceHero as InsertCmsPage["content"];
      }

      const windowDesign = applyWindowDesign(page.slug, updates.content ?? page.content);
      if (windowDesign) updates.content = windowDesign as InsertCmsPage["content"];

      // Apply the selected benefits design once, preserving subsequent CMS edits.
      if (page.slug === "services-frameless-showers") {
        const content = updates.content ?? page.content;
        if (isRecord(content) && Array.isArray(content.blocks)) {
          const meta = isRecord(content._system) ? content._system : {};
          const index = content.blocks.findIndex(
            (block) =>
              isRecord(block) &&
              block.type === "cards-grid" &&
              isRecord(block.props) &&
              block.props.title === GLASS_SHOWER_BENEFITS.title,
          );
          if (meta.openShowerBenefits2026 !== true && index >= 0) {
            const blocks = [...content.blocks];
            const block = blocks[index];
            blocks[index] = { ...block, props: { ...block.props, ...GLASS_SHOWER_BENEFITS } };
            updates.content = {
              ...content,
              blocks,
              _system: { ...meta, openShowerBenefits2026: true },
            } as InsertCmsPage["content"];
          }
        }
      }

      // Write the installation-focused H1 and subheading once; later CMS edits
      // remain authoritative. SEO title and description come from glass-seo.ts.
      if (page.slug === "services-frameless-showers") {
        const content = updates.content ?? page.content;
        const meta = isRecord(content) && isRecord(content._system) ? content._system : {};
        const heroIndex =
          isRecord(content) && Array.isArray(content.blocks)
            ? content.blocks.findIndex((block) => isRecord(block) && block.type === "hero")
            : -1;
        if (meta.framelessGlassEnclosureHero2026 !== true && isRecord(content) && heroIndex >= 0) {
          const hero = GLASS_SERVICE_HEROES[page.slug];
          const blocks = [...(content.blocks as unknown[])];
          const heroBlock = blocks[heroIndex] as Record<string, unknown>;
          blocks[heroIndex] = {
            ...heroBlock,
            props: {
              ...(isRecord(heroBlock.props) ? heroBlock.props : {}),
              heading: hero.heading,
              subheading: `<p>${hero.subheading}</p>`,
            },
          };
          updates.content = {
            ...content,
            blocks,
            _system: { ...meta, framelessGlassEnclosureHero2026: true },
          } as InsertCmsPage["content"];
        }
      }

      // Add the approved project once; later CMS edits or removal remain authoritative.
      if (page.slug === "services-frameless-showers") {
        const content = updates.content ?? page.content;
        if (isRecord(content) && Array.isArray(content.blocks)) {
          const meta = isRecord(content._system) ? content._system : {};
          const galleryIndex = content.blocks.findIndex(
            (block) =>
              isRecord(block) &&
              block.type === "image-grid" &&
              isRecord(block.props) &&
              block.props.title === "Our Frameless Shower Work",
          );
          if (meta.southparkProject2026 !== true && galleryIndex >= 0) {
            const blocks = [...content.blocks];
            if (
              !blocks.some(
                (block) => isRecord(block) && block.id === GLASS_SOUTHPARK_PROJECT_BLOCK.id,
              )
            ) {
              blocks.splice(galleryIndex, 0, GLASS_SOUTHPARK_PROJECT_BLOCK);
            }
            updates.content = {
              ...content,
              blocks,
              _system: {
                ...meta,
                southparkProject2026: true,
                southparkProjectFoxcroftStory2026: true,
                southparkProjectEditorialLayout2026: true,
                southparkProjectFoxcroftUnbold2026: true,
              },
            } as InsertCmsPage["content"];
          } else if (meta.southparkProjectEditorialLayout2026 !== true) {
            const projectIndex = content.blocks.findIndex(
              (block) => isRecord(block) && block.id === GLASS_SOUTHPARK_PROJECT_BLOCK.id,
            );
            if (projectIndex >= 0) {
              const blocks = [...content.blocks];
              blocks[projectIndex] = GLASS_SOUTHPARK_PROJECT_BLOCK;
              updates.content = {
                ...content,
                blocks,
                _system: {
                  ...meta,
                  southparkProjectFoxcroftStory2026: true,
                  southparkProjectEditorialLayout2026: true,
                  southparkProjectFoxcroftUnbold2026: true,
                },
              } as InsertCmsPage["content"];
            }
          } else if (meta.southparkProjectFoxcroftUnbold2026 !== true) {
            const projectIndex = content.blocks.findIndex(
              (block) => isRecord(block) && block.id === GLASS_SOUTHPARK_PROJECT_BLOCK.id,
            );
            if (projectIndex >= 0) {
              const block = content.blocks[projectIndex];
              if (
                isRecord(block) &&
                isRecord(block.props) &&
                typeof block.props.body === "string" &&
                block.props.body.includes("<strong>Foxcroft</strong>")
              ) {
                const blocks = [...content.blocks];
                blocks[projectIndex] = {
                  ...block,
                  props: {
                    ...block.props,
                    body: block.props.body.replace("<strong>Foxcroft</strong>", "Foxcroft"),
                  },
                };
                updates.content = {
                  ...content,
                  blocks,
                  _system: { ...meta, southparkProjectFoxcroftUnbold2026: true },
                } as InsertCmsPage["content"];
              }
            }
          }
        }
      }

      const locationAltReplacement = getLocationHeroAltReplacement(page.slug);
      const locationCorrections = [
        ...(locationCopyCorrections[page.slug] ?? []),
        ...(locationAltReplacement ? [locationAltReplacement] : []),
      ];
      if (locationCorrections.length > 0) {
        const correctedLocationContent = replaceStoredStrings(
          updates.content ?? page.content,
          locationCorrections,
        );
        if (correctedLocationContent !== (updates.content ?? page.content)) {
          updates.content = correctedLocationContent as InsertCmsPage["content"];
        }
      }

      const contentWithDougPortrait = addDougPortraitToLocationPage(
        page.slug,
        updates.content ?? page.content,
      );
      if (contentWithDougPortrait) {
        updates.content = contentWithDougPortrait as InsertCmsPage["content"];
      }

      if (page.slug === "home") {
        const contentWithHeroAlt = ensureHomeHeroDefaults(updates.content ?? page.content);
        if (contentWithHeroAlt) updates.content = contentWithHeroAlt as InsertCmsPage["content"];
      }

      const contentWithCallFirstButtons = applyCallFirstButtons(updates.content ?? page.content);
      if (contentWithCallFirstButtons) {
        updates.content = contentWithCallFirstButtons as InsertCmsPage["content"];
      }

      const contentWithQuoteCta = applyQuoteCtaRefresh(updates.content ?? page.content);
      if (contentWithQuoteCta) {
        updates.content = contentWithQuoteCta as InsertCmsPage["content"];
      }

      const contentWithCommercialLink = addCommercialServiceIntroLink(
        page.slug,
        updates.content ?? page.content,
      );
      if (contentWithCommercialLink) {
        updates.content = contentWithCommercialLink as InsertCmsPage["content"];
      }

      if (page.slug === "services") {
        const content = updates.content ?? page.content;
        if (isRecord(content) && Array.isArray(content.blocks)) {
          const [hero, ...rest] = content.blocks;
          if (isRecord(hero) && hero.type === "hero" && isRecord(hero.props)) {
            const original = hero.props;
            const props = { ...original };
            if (props.backgroundImageUrl === "/images/glass-door-pro/gallery-shower1-1280w.webp") {
              props.backgroundImageUrl = SERVICES_HERO_IMAGE;
              props.backgroundImageAlt = SERVICES_HERO_ALT;
            }
            if (props.heading === "Glass and Door Services in Charlotte, NC") {
              props.locationHeading = SERVICES_HUB_HERO.locationHeading;
              props.heading = SERVICES_HUB_HERO.heading;
            }
            if (
              props.subheading ===
              "<p>Frameless showers, windows, and doors for your home, plus storefront glass and commercial doors for your business — measured and installed personally by Doug across Charlotte and nearby towns.</p>"
            ) {
              props.subheading = `<p>${SERVICES_HUB_HERO.subheading}</p>`;
            }
            if (Object.keys(props).some((key) => props[key] !== original[key])) {
              updates.content = { ...content, blocks: [{ ...hero, props }, ...rest] };
            }
          }
        }
      }

      if (page.slug === "services-commercial-door-replacement-repair") {
        const content = updates.content ?? page.content;
        const updatedCardCopy = replaceStoredStrings(content, [
          ["Misaligned & Dragging Doors", "Commercial Door Frame Repair & Alignment"],
          [
            "Doors that drag on the floor, bind in the frame, or require significant force to open or close are usually suffering from frame shift, hinge wear, or installation movement over time. We diagnose the root cause and correct the alignment — adjusting hinges, shimming the frame, or addressing the underlying issue rather than treating the symptom.",
            "If your commercial door drags, rubs against the frame, or won’t latch, we check whether the problem is with the frame, hinges, or hardware. If the frame can be realigned, we adjust it so the door opens, closes, and latches properly. If the damage is beyond what adjustment can fix, we’ll explain what needs to be replaced before work begins.",
          ],
        ]);
        if (updatedCardCopy !== content) {
          updates.content = updatedCardCopy as InsertCmsPage["content"];
        }
      }

      if (page.slug === "services-commercial-storefront-glass-replacement-repair") {
        const content = updates.content ?? page.content;
        const updatedStorefrontCopy = replaceStoredStrings(content, [
          [
            "<p>Board-up and glass replacement to secure your storefront and restore damaged windows and doors.</p>",
            "<p>Broken storefront glass in Charlotte? We can replace a single damaged panel if the existing frame is in good condition. If the opening needs to be secured before the new glass is ready, we can help with temporary board-up.</p>",
          ],
          ["Cracked or Damaged Panel Repair", "Cracked Storefront Glass Assessment"],
          [
            "Not every storefront glass situation is an emergency. Hairline cracks, edge damage, or developing seal failures can often be monitored and addressed on a scheduled basis. We assess the severity and advise on whether immediate replacement is warranted or whether the panel can be addressed on a planned timeline.",
            "If you notice a crack, chipped edge, or fogging between panes, we’ll inspect the glass and frame. We’ll explain whether the panel needs prompt replacement or whether the work can be scheduled.",
          ],
        ]);
        if (updatedStorefrontCopy !== content) {
          updates.content = updatedStorefrontCopy as InsertCmsPage["content"];
        }
      }

      if (page.slug === "services-commercial-storefront-glass-installation") {
        const content = updates.content ?? page.content;
        const updatedInquiryCopy = replaceStoredStrings(content, [
          [
            "Call or submit a project inquiry and Doug will follow up directly. We work with GCs, project managers, and business owners — and we respond fast.",
            "Tell Doug where the project is, whether it’s a new storefront or an update to an existing one, and when you need it installed. If you have drawings or rough opening dimensions, mention those too.",
          ],
        ]);
        if (updatedInquiryCopy !== content) {
          updates.content = updatedInquiryCopy as InsertCmsPage["content"];
        }
      }

      if (page.slug === commercialDoorInstallationSlug) {
        const content = updates.content ?? page.content;
        const updatedEntranceCopy = replaceStoredStrings(content, [
          [
            "<p>Charlotte's commercial construction and renovation activity means consistent demand for reliable commercial door contractors. Business owners opening new locations, landlords preparing tenant spaces, and GCs managing commercial fit-outs all need the same thing: a door contractor who delivers on scope and schedule without creating issues on the job site. That's what Glass & Door Pro provides.</p>",
            '<p>You don’t have to replace the whole storefront to install a new entry door. We install standalone aluminum-framed glass doors as well as complete entrance systems for Charlotte businesses. If your existing door sticks, won’t close, or has damaged hardware, see our <a href="/services/commercial-door-replacement-repair">commercial door repair service</a>.</p>',
          ],
        ]);
        if (updatedEntranceCopy !== content) {
          updates.content = updatedEntranceCopy as InsertCmsPage["content"];
        }
      }

      if (
        page.slug === "services-commercial-storefront-glass-installation" ||
        page.slug === commercialDoorInstallationSlug
      ) {
        const content = updates.content ?? page.content;
        if (isRecord(content) && Array.isArray(content.blocks)) {
          const meta = isRecord(content._system) ? content._system : {};
          const storefront = page.slug === "services-commercial-storefront-glass-installation";
          const project = storefront
            ? GLASS_CHARLOTTE_STOREFRONT_PROJECT_BLOCK
            : GLASS_COMMERCIAL_ENTRY_DOORS_PROJECT_BLOCK;
          const detailsTitle = storefront
            ? "Commercial Storefront Glass Systems We Install"
            : "Commercial Doors We Install";
          const detailsIndex = content.blocks.findIndex(
            (block) =>
              isRecord(block) &&
              block.type === "cards-grid" &&
              isRecord(block.props) &&
              block.props.title === detailsTitle,
          );
          if (meta.commercialProjectPlacement2026 !== true && detailsIndex >= 0) {
            const blocks = content.blocks.filter(
              (block) =>
                block?.id !== GLASS_CHARLOTTE_STOREFRONT_PROJECT_BLOCK.id &&
                block?.id !== GLASS_COMMERCIAL_ENTRY_DOORS_PROJECT_BLOCK.id,
            );
            const insertionIndex = blocks.findIndex(
              (block) => isRecord(block.props) && block.props.title === detailsTitle,
            );
            blocks.splice(insertionIndex, 0, project);
            updates.content = {
              ...content,
              blocks,
              _system: {
                ...meta,
                charlotteStorefrontProject2026: true,
                commercialProjectPlacement2026: true,
                ...(storefront ? {} : { commercialEntryDoorsStory2026: true }),
              },
            } as InsertCmsPage["content"];
            const seo = getGlassServiceSeoOverride(page.slug);
            updates.seoTitle = seo?.title;
            updates.seoDescription = seo?.description;
            updates.ogImageUrl = project.props.imageUrl;
          } else if (!storefront && meta.commercialEntryDoorsStory2026 !== true) {
            const projectIndex = content.blocks.findIndex(
              (block) =>
                isRecord(block) && block.id === GLASS_COMMERCIAL_ENTRY_DOORS_PROJECT_BLOCK.id,
            );
            if (projectIndex >= 0) {
              const blocks = [...content.blocks];
              blocks[projectIndex] = GLASS_COMMERCIAL_ENTRY_DOORS_PROJECT_BLOCK;
              updates.content = {
                ...content,
                blocks,
                _system: { ...meta, commercialEntryDoorsStory2026: true },
              } as InsertCmsPage["content"];
            }
          }
        }
      }

      const currentSeoDescription = updates.seoDescription ?? page.seoDescription;
      const seoDescriptionWithoutLegacyMonroeBase = replaceStoredStrings(
        currentSeoDescription,
        legacyMonroeBaseReplacements,
      );
      if (seoDescriptionWithoutLegacyMonroeBase !== currentSeoDescription) {
        updates.seoDescription = seoDescriptionWithoutLegacyMonroeBase as string;
      }

      const contentWithoutLegacyMonroeBase = replaceStoredStrings(
        updates.content ?? page.content,
        legacyMonroeBaseReplacements,
      );
      if (contentWithoutLegacyMonroeBase !== (updates.content ?? page.content)) {
        updates.content = contentWithoutLegacyMonroeBase as InsertCmsPage["content"];
      }

      const contentWithCurrentBusinessDetails = updateStoredBusinessDetails(
        updates.content ?? page.content,
      );
      if (contentWithCurrentBusinessDetails !== (updates.content ?? page.content)) {
        updates.content = contentWithCurrentBusinessDetails as InsertCmsPage["content"];
      }

      const contentWithServiceAreaOrder = replaceStoredStrings(
        updates.content ?? page.content,
        legacyServiceAreaListReplacements,
      );
      if (contentWithServiceAreaOrder !== (updates.content ?? page.content)) {
        updates.content = contentWithServiceAreaOrder as InsertCmsPage["content"];
      }

      const contentWithPlainServiceAreaOrder = replaceStoredStrings(
        updates.content ?? page.content,
        legacyPlainServiceAreaListReplacements,
      );
      if (contentWithPlainServiceAreaOrder !== (updates.content ?? page.content)) {
        updates.content = contentWithPlainServiceAreaOrder as InsertCmsPage["content"];
      }

      const locationCopy = getGlassLocationSearchCopy(page.slug);
      const locationSystemMeta =
        isRecord(page.content) && isRecord(page.content._system) ? page.content._system : {};
      if (locationCopy && locationSystemMeta.locationHero2026 !== true) {
        updates.seoTitle = locationCopy.title;
        updates.seoDescription = locationCopy.description;
        const locationContent = updateGlassLocationSearchContent(
          page.slug,
          (updates.content ?? page.content) as InsertCmsPage["content"],
        );
        if (isRecord(locationContent)) {
          updates.content = {
            ...locationContent,
            _system: {
              ...locationSystemMeta,
              showerSearchPositioning2026: true,
              locationHero2026: true,
              ...(page.slug === "service-areas-weddington"
                ? { weddingtonHero2026: true, weddingtonHeroCopy2026: true }
                : {}),
            },
          };
        }
      }

      // Update the previous location search title without changing descriptions or hero copy.
      if (
        locationCopy &&
        page.seoTitle === `Glass Shower Door Installation in ${locationCopy.place}`
      ) {
        updates.seoTitle = locationCopy.title;
      }

      // Replace the previous location snippet while retaining any later custom descriptions.
      if (
        locationCopy &&
        page.seoDescription ===
          `Custom glass shower door installation in ${locationCopy.place}. Doug personally measures and installs every door. Call (704) 771-6111 for a free quote.`
      ) {
        updates.seoDescription = locationCopy.description;
      }

      // Rename the deployed location H1 without overwriting later copy or styling edits.
      if (locationCopy) {
        const content = updates.content ?? page.content;
        if (isRecord(content) && Array.isArray(content.blocks)) {
          const heroIndex = content.blocks.findIndex(
            (block) => isRecord(block) && block.type === "hero",
          );
          const hero = content.blocks[heroIndex];
          if (
            isRecord(hero) &&
            isRecord(hero.props) &&
            hero.props.heading === "Glass Shower Door Installer"
          ) {
            const blocks = [...content.blocks];
            blocks[heroIndex] = {
              ...hero,
              props: { ...hero.props, heading: "Glass Shower Door Installation" },
            };
            updates.content = { ...content, blocks } as InsertCmsPage["content"];
          }
        }
      }

      const cityShowerCopy = getCityShowerPageCopy(page.slug);
      if (cityShowerCopy) {
        const cityContent = updates.content ?? page.content;
        const citySystemMeta =
          isRecord(cityContent) && isRecord(cityContent._system) ? cityContent._system : {};
        // Waxhaw shipped first under its own flag.
        if (
          citySystemMeta.cityShowerPage2026 !== true &&
          citySystemMeta.waxhawShowerPage2026 !== true
        ) {
          const rebuiltCityContent = buildCityShowerPageContent(
            page.slug,
            cityContent as InsertCmsPage["content"],
          );
          if (isRecord(rebuiltCityContent) && rebuiltCityContent !== cityContent) {
            updates.content = {
              ...rebuiltCityContent,
              _system: {
                ...citySystemMeta,
                cityShowerPage2026: true,
                cityLandmarks2026: true,
                cityLandmarksRevised2026: true,
              },
            };
            updates.seoKeywords = cityShowerCopy.seoKeywords;
          }
        }

        // Adds the town's landmark sentence to the neighborhoods section once,
        // replacing an earlier sentence for that town.
        const landmarkContent = updates.content ?? page.content;
        const landmarkMeta =
          isRecord(landmarkContent) && isRecord(landmarkContent._system)
            ? landmarkContent._system
            : {};
        if (landmarkMeta.cityLandmarksRevised2026 !== true) {
          const withLandmarks = addCityLandmarksToPage(
            page.slug,
            landmarkContent as InsertCmsPage["content"],
          );
          if (isRecord(withLandmarks)) {
            updates.content = {
              ...withLandmarks,
              _system: { ...landmarkMeta, cityLandmarks2026: true, cityLandmarksRevised2026: true },
            };
          }
        }
      }

      if (page.slug === "areas-served-charlotte-nc") {
        // Limit the Charlotte page's nearby towns to the city pages, once; other edits are kept.
        const charlotteContent = updates.content ?? page.content;
        const charlotteMeta =
          isRecord(charlotteContent) && isRecord(charlotteContent._system)
            ? charlotteContent._system
            : {};
        const toItems = (areas: string[]) => areas.map((area) => `<li>${area}</li>`).join("");
        const before = JSON.stringify(charlotteContent);
        const previousItems = JSON.stringify(toItems(CHARLOTTE_PREVIOUS_NEARBY_AREAS)).slice(1, -1);
        if (charlotteMeta.charlotteNearbyAreas2026 !== true && before.includes(previousItems)) {
          const nextItems = JSON.stringify(toItems(CHARLOTTE_NEARBY_AREAS)).slice(1, -1);
          const rebuilt = JSON.parse(before.replace(previousItems, nextItems));
          updates.content = {
            ...rebuilt,
            _system: { ...charlotteMeta, charlotteNearbyAreas2026: true },
          } as InsertCmsPage["content"];
        }
      }

      if (getGlassLocationSearchCopy(page.slug)) {
        // Town pages show the current Google reviews, like the homepage and Reviews page.
        const contentWithReviews = ensureGoogleReviewItems(updates.content ?? page.content, false, {
          anyTestimonialsBlock: true,
        });
        if (contentWithReviews) updates.content = contentWithReviews as InsertCmsPage["content"];
      }

      const withoutRelatedServices = removeRelatedServiceSections(updates.content ?? page.content);
      if (withoutRelatedServices) updates.content = withoutRelatedServices;

      if (isGlassServicePageSlug(page.slug)) {
        const withRelated = restoreRelatedServices(page.slug, updates.content ?? page.content);
        if (withRelated) updates.content = withRelated;
        const unlinkedAreas = unlinkServiceAreaNames(updates.content ?? page.content);
        if (unlinkedAreas) updates.content = unlinkedAreas;
      }

      if (Object.keys(updates).length > 0) {
        await storage.cmsPages.updatePage(page.id, {
          ...updates,
          updatedBy: page.updatedBy,
        });
      }
    }),
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isSystemRetiredCmsPageContent(content: unknown) {
  if (!isRecord(content)) return false;

  if (SYSTEM_RETIRED_PAGE_MARKERS.some((key) => content[key] === true)) {
    return true;
  }

  const systemMeta = content._system ?? content.system;
  return (
    isRecord(systemMeta) && SYSTEM_RETIRED_PAGE_MARKERS.some((key) => systemMeta[key] === true)
  );
}

export async function ensureSystemCmsPages() {
  await normalizeStoredCmsPages();

  const retiredSlugs = [
    "about",
    "contact",
    "directory",
    "events",
    "insights",
    "join",
    "recordings",
  ];
  await Promise.all(
    retiredSlugs.map(async (retiredSlug) => {
      const existingPage = await storage.cmsPages.getPageBySlug(retiredSlug);
      if (
        existingPage &&
        isSystemRetiredCmsPageContent(existingPage.content) &&
        (existingPage.status !== "draft" || existingPage.noindex !== true)
      ) {
        await storage.cmsPages.updatePage(existingPage.id, {
          status: "draft",
          noindex: true,
          updatedBy: existingPage.updatedBy,
        });
      }
    }),
  );

  const existingPrivacyPolicy = await storage.cmsPages.getPageBySlug("privacy-policy");
  if (!existingPrivacyPolicy) {
    await storage.cmsPages.createPage({
      title: "Privacy Policy",
      slug: "privacy-policy",
      pageType: "custom",
      template: "full-width",
      status: "published",
      content: buildPrivacyPolicyContent(),
      seoTitle: "Privacy Policy | Glass & Door Pro",
      seoDescription:
        "Review how Glass & Door Pro handles contact form details, service inquiries, cookies, analytics, and customer records.",
      seoKeywords:
        "Glass & Door Pro privacy policy, Charlotte glass company privacy, customer information",
      ogImageUrl: "",
      canonicalUrl: "",
      noindex: true,
      publishedAt: new Date(),
      scheduledAt: null,
      createdBy: null,
      updatedBy: null,
      sidebarId: null,
    });
  }

  const existingTermsOfService = await storage.cmsPages.getPageBySlug("terms-of-service");
  if (!existingTermsOfService) {
    await storage.cmsPages.createPage({
      title: "Terms of Service",
      slug: "terms-of-service",
      pageType: "custom",
      template: "full-width",
      status: "published",
      content: buildTermsOfServiceContent(),
      seoTitle: "Terms of Service | Glass & Door Pro",
      seoDescription:
        "Review Glass & Door Pro website terms for estimates, service information, third-party links, and site content.",
      seoKeywords:
        "Glass & Door Pro terms of service, Charlotte glass company terms, website terms",
      ogImageUrl: "",
      canonicalUrl: "",
      noindex: true,
      publishedAt: new Date(),
      scheduledAt: null,
      createdBy: null,
      updatedBy: null,
      sidebarId: null,
    });
  }

  const existingDisclaimer = await storage.cmsPages.getPageBySlug("disclaimer");
  if (!existingDisclaimer) {
    await storage.cmsPages.createPage({
      title: "Disclaimer",
      slug: "disclaimer",
      pageType: "custom",
      template: "full-width",
      status: "published",
      content: buildDisclaimerContent(),
      seoTitle: "Disclaimer | Glass & Door Pro",
      seoDescription:
        "Review Glass & Door Pro disclaimers about website information, estimates, repair recommendations, pricing, and commercial work.",
      seoKeywords:
        "Glass & Door Pro disclaimer, glass service disclaimer, Charlotte glass company disclaimer",
      ogImageUrl: "",
      canonicalUrl: "",
      noindex: false,
      publishedAt: new Date(),
      scheduledAt: null,
      createdBy: null,
      updatedBy: null,
      sidebarId: null,
    });
  }
}
