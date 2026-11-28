import fs from 'node:fs';
import path from 'node:path';

export interface PlanConfig {
  id: string;
  name: string;
  badge: string;
  popular: boolean;
  price: string;
  numericPrice: number;
  period: string;
  dailyMath: string;
  perToolMath: string;
  toolCount: string;
  accessMethod: string;
  support: string;
  difference: string;
  checkoutUrl: string;
  ctaLabel: string;
  features: string[];
  excluded: string[];
}

export interface TrustPageLink {
  label: string;
  route: string;
}

export interface SiteConfig {
  brandName: string;
  brandPossessive: string;
  siteUrl: string;
  paymentBaseUrl: string;
  brandEmail: string;
  whatsappUrl: string;
  acceptedPaymentMethods: string[];
  supportPolicy: string;
  renewalPolicy: string;
  refundPolicySummary: string;
  addressPolicy: string;
  plans: PlanConfig[];
  trustPages: TrustPageLink[];
}

const settingsPath = path.resolve(process.cwd(), 'content/settings.json');

export function getSiteConfig(): SiteConfig {
  const raw = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
  const brandName = String(raw.siteName || 'SEO Group Buy Tools').trim();
  const siteUrl = String(raw.siteUrl || 'https://seogroupsbuytools.com').replace(/\/$/, '');
  const paymentBaseUrl = String(raw.paymentBaseUrl || 'https://pay.seogroupsbuytools.com').replace(/\/$/, '');
  const brandEmail = String(raw.brandEmail || 'seotoolsgroupbuy.us@gmail.com').trim();
  const whatsappUrl = String(raw.whatsappUrl || 'https://wa.me/447845432224').trim();

  return {
    brandName,
    brandPossessive: brandName.endsWith('s') ? `${brandName}'` : `${brandName}'s`,
    siteUrl,
    paymentBaseUrl,
    brandEmail,
    whatsappUrl,
    acceptedPaymentMethods: [
      'Major credit & debit cards via checkout portal',
      'Online billing processed at pay.seogroupsbuytools.com',
    ],
    supportPolicy: `Email support (${brandEmail}) and WhatsApp support desk; Basic replies within 24h, Pro target under 4h, Agency target under 1h.`,
    renewalPolicy:
      'Monthly, quarterly, and annual billing options available. Subscriptions may be cancelled anytime before the next billing cycle via support or your account portal.',
    refundPolicySummary:
      '7-day refund window on new subscriptions when core included tools remain inaccessible after support review.',
    addressPolicy: 'Remote digital service; no public street address listed.',
    plans: Array.isArray(raw.plans) ? raw.plans : [],
    trustPages: Array.isArray(raw.trustPages) ? raw.trustPages : [],
  };
}

export const siteConfig = getSiteConfig();
