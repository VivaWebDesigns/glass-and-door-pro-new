import { stripHtml } from "@/lib/html";

export type JsonLdObject = Record<string, unknown>;

export function buildBreadcrumbLd(items: Array<{ name: string; url: string }>): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

interface FaqItem {
  question: string;
  answer: string;
}

interface FaqBlock {
  type: string;
  props: {
    items?: FaqItem[];
    title?: string;
  };
}

interface BuilderContent {
  blocks?: FaqBlock[];
}

export function extractFaqItems(pageContent: unknown): FaqItem[] {
  if (!pageContent || typeof pageContent !== "object") return [];
  const content = pageContent as BuilderContent;
  if (!Array.isArray(content.blocks)) return [];

  const items: FaqItem[] = [];
  for (const block of content.blocks) {
    if (block.type === "faq" && Array.isArray(block.props?.items)) {
      for (const item of block.props.items) {
        if (item.question && item.answer) {
          items.push({ question: stripHtml(item.question), answer: stripHtml(item.answer) });
        }
      }
    }
  }
  return items;
}

export function buildFaqPageLd(faqItems: FaqItem[]): JsonLdObject | null {
  if (faqItems.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
