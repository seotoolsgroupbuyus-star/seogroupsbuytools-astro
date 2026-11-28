export interface ProductWorkflow {
  title: string;
  summary: string;
}

export interface ProductFaq {
  question: string;
  answerHtml: string;
}

export interface ProductComparisonRow {
  criterion: string;
  direct: string;
  shared: string;
}

export interface ProductLimitsBreakdown {
  included: string[];
  notIncluded: string[];
}

export interface ProductData {
  itemName: string;
  offerType: string;
  overview: string[];
  workflows: ProductWorkflow[];
  flagshipLimits?: ProductLimitsBreakdown;
  fairUseLimits: string;
  bestFit: string[];
  whenToSkip: string[];
  buyingCheck: string[];
  whyBuyHighlights: string[];
  comparisonRows: ProductComparisonRow[];
  faqs: ProductFaq[];
}

export function stripHtmlTags(html: string): string {
  return String(html || '')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}
