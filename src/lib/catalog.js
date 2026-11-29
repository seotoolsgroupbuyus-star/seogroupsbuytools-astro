import fs from 'node:fs';
import path from 'node:path';
import { cleanRoute } from './clean-routes.js';

const CATEGORY_META = {
  'seo-tools': { label: 'SEO Tools', short: 'SEO', hub: '/seo-tools/' },
  'design-tools': { label: 'Design Tools', short: 'Design', hub: '/design-tools/' },
  'spy-tools': { label: 'Spy & Ad Intelligence', short: 'Spy & Ads', hub: '/spy-tools/' },
  'ai-writing-tools': { label: 'AI Writing Tools', short: 'AI Writing', hub: '/ai-writing-tools/' },
  'ecommerce-tools': { label: 'E-commerce Tools', short: 'E-commerce', hub: '/ecommerce-tools/' },
  tools: { label: 'Marketing Tools', short: 'Marketing', hub: '/tools/' },
};

const FLAGSHIP_ROUTES = new Set([
  '/seo-tools/semrush/',
  '/seo-tools/ahrefs/',
  '/seo-tools/moz-pro/',
  '/seo-tools/surfer-seo/',
  '/design-tools/canva-pro/',
  '/design-tools/adobe-creative-cloud/',
  '/ecommerce-tools/helium-10/',
  '/ecommerce-tools/jungle-scout/',
  '/spy-tools/adspy/',
  '/spy-tools/pipiads/',
  '/ai-writing-tools/quillbot/',
  '/ai-writing-tools/copy-ai/',
]);

export function cleanToolName(raw) {
  return String(raw || '')
    .replace(/\s+group\s+buy.*$/i, '')
    .replace(/\s*—.*$/, '')
    .trim();
}

export function getInitials(name) {
  const words = cleanToolName(name)
    .replace(/[^a-zA-Z0-9\s.]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return 'ST';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function monogramDataUri(name) {
  const initials = getInitials(name);
  const label = cleanToolName(name).slice(0, 22);
  let hash = 0;
  for (let i = 0; i < label.length; i++) hash = (hash * 31 + label.charCodeAt(i)) >>> 0;
  const hue = 205 + (hash % 42);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><rect width="160" height="160" rx="28" fill="hsl(${hue} 70% 42%)"/><text x="80" y="92" text-anchor="middle" font-family="Plus Jakarta Sans,Arial,sans-serif" font-size="52" font-weight="800" fill="#ffffff">${initials.replace(/[<>&"]/g, '')}</text></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

export function parseNumericPrice(priceStr) {
  const m = String(priceStr || '').match(/([\d]+(?:\.\d{1,2})?)/);
  return m ? parseFloat(m[1]) : 5;
}

// Normalize prices shown on catalog and related-tool cards only.
// Keep the lowest advertised price as the single display value, with a $5 floor.
export function normalizeCardPrice(name, rawPrice) {
  if (/ahrefs/i.test(String(name || ''))) return '$20';
  const match = String(rawPrice || '').match(/([\d]+(?:\.\d{1,2})?)/);
  const amount = match ? parseFloat(match[1]) : 5;
  return String.fromCharCode(36) + Math.max(5, amount).toString();
}

export function formatDailyCost(numPrice) {
  if (!Number.isFinite(numPrice) || numPrice <= 0) return '$0.17/day';
  return '$' + (numPrice / 30).toFixed(2) + '/day';
}

export function recommendedPlanForTool(category, priceNum, plans = []) {
  const findPlan = id => plans.find(p => p.id === id) || null;
  if (category === 'seo-tools' && priceNum <= 5 && !/ahrefs/i.test(category)) {
    return findPlan('basic') || findPlan('pro');
  }
  if (category === 'spy-tools' || category === 'ecommerce-tools' || priceNum >= 8) {
    return findPlan('pro') || findPlan('agency');
  }
  return findPlan('pro') || findPlan('basic');
}

export function loadSettings() {
  const file = path.resolve(process.cwd(), 'content/settings.json');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

export function loadCatalog(settingsInput) {
  const settings = settingsInput || loadSettings();
  const dir = path.resolve(process.cwd(), 'content/products');
  const checkoutUrl = String(settings.paymentBaseUrl || 'https://pay.seogroupsbuytools.com').replace(/\/$/, '');
  const plans = Array.isArray(settings.plans) ? settings.plans : [];

  const items = fs
    .readdirSync(dir)
    .filter(name => name.endsWith('.json'))
    .map(name => {
      const data = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
      const oldRoute = data.route || '/';
      const route = cleanRoute(oldRoute, true);
      const seg = oldRoute.replace(/^\/|\/$/g, '').split('/')[0] || 'tools';
      const cat = CATEGORY_META[seg] || CATEGORY_META.tools;
      const hero = data.productHero || {};
      const fullTitle = String(hero.name || data.title || name).trim();
      const shortName = cleanToolName(fullTitle);
      const price = normalizeCardPrice(shortName, hero.price || '$5');
      const priceNum = parseNumericPrice(price);
      const dailyCost = formatDailyCost(priceNum);
      const rawImage = String(hero.image || '').trim();
      const isLocalPng = rawImage.startsWith('/assets/');
      const fallbackSvg = monogramDataUri(shortName);
      const image = isLocalPng ? rawImage : fallbackSvg;
      const recPlan =
        shortName.toLowerCase().includes('ahrefs') || seg === 'design-tools' || seg === 'seo-tools'
          ? plans.find(p => p.id === 'pro') || plans[0]
          : seg === 'spy-tools' || seg === 'ecommerce-tools'
            ? plans.find(p => p.id === 'agency') || plans.find(p => p.id === 'pro')
            : plans.find(p => p.id === 'basic') || plans[0];

      return {
        route,
        slug: route.replace(/^\/|\/$/g, ''),
        name: shortName,
        fullName: fullTitle,
        offerType: String(data.productData?.offerType || 'Group Buy').trim(),
        category: seg,
        categoryLabel: cat.label,
        categoryShort: cat.short,
        categoryHub: cat.hub,
        price,
        priceNum,
        dailyCost,
        image,
        fallbackImage: fallbackSvg,
        initials: getInitials(shortName),
        description: String(hero.description || data.description || '').trim(),
        checkoutUrl,
        recommendedPlanId: recPlan?.id || 'pro',
        recommendedPlanName: recPlan?.name || 'Pro',
        recommendedPlanPrice: recPlan?.price || '$15',
        flagship: FLAGSHIP_ROUTES.has(oldRoute),
        planEligibility:
          seg === 'seo-tools' && !/ahrefs/i.test(shortName) && priceNum <= 5
            ? ['basic', 'pro', 'agency']
            : seg === 'seo-tools' || seg === 'design-tools' || seg === 'ai-writing-tools'
              ? ['pro', 'agency']
              : ['agency', 'pro'],
      };
    });

  items.sort((a, b) => {
    if (a.flagship !== b.flagship) return a.flagship ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return items;
}
 + Math.max(5, amount).toString();
}

export function formatDailyCost(numPrice) {
  if (!Number.isFinite(numPrice) || numPrice <= 0) return '$0.17/day';
  return '$' + (numPrice / 30).toFixed(2) + '/day';
}

export function recommendedPlanForTool(category, priceNum, plans = []) {
  const findPlan = id => plans.find(p => p.id === id) || null;
  if (category === 'seo-tools' && priceNum <= 5 && !/ahrefs/i.test(category)) {
    return findPlan('basic') || findPlan('pro');
  }
  if (category === 'spy-tools' || category === 'ecommerce-tools' || priceNum >= 8) {
    return findPlan('pro') || findPlan('agency');
  }
  return findPlan('pro') || findPlan('basic');
}

export function loadSettings() {
  const file = path.resolve(process.cwd(), 'content/settings.json');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

export function loadCatalog(settingsInput) {
  const settings = settingsInput || loadSettings();
  const dir = path.resolve(process.cwd(), 'content/products');
  const checkoutUrl = String(settings.paymentBaseUrl || 'https://pay.seogroupsbuytools.com').replace(/\/$/, '');
  const plans = Array.isArray(settings.plans) ? settings.plans : [];

  const items = fs
    .readdirSync(dir)
    .filter(name => name.endsWith('.json'))
    .map(name => {
      const data = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
      const oldRoute = data.route || '/';
      const route = cleanRoute(oldRoute, true);
      const seg = oldRoute.replace(/^\/|\/$/g, '').split('/')[0] || 'tools';
      const cat = CATEGORY_META[seg] || CATEGORY_META.tools;
      const hero = data.productHero || {};
      const fullTitle = String(hero.name || data.title || name).trim();
      const shortName = cleanToolName(fullTitle);
      const price = String(hero.price || '$5').trim();
      const priceNum = parseNumericPrice(price);
      const dailyCost = formatDailyCost(priceNum);
      const rawImage = String(hero.image || '').trim();
      const isLocalPng = rawImage.startsWith('/assets/');
      const fallbackSvg = monogramDataUri(shortName);
      const image = isLocalPng ? rawImage : fallbackSvg;
      const recPlan =
        shortName.toLowerCase().includes('ahrefs') || seg === 'design-tools' || seg === 'seo-tools'
          ? plans.find(p => p.id === 'pro') || plans[0]
          : seg === 'spy-tools' || seg === 'ecommerce-tools'
            ? plans.find(p => p.id === 'agency') || plans.find(p => p.id === 'pro')
            : plans.find(p => p.id === 'basic') || plans[0];

      return {
        route,
        slug: route.replace(/^\/|\/$/g, ''),
        name: shortName,
        fullName: fullTitle,
        offerType: String(data.productData?.offerType || 'Group Buy').trim(),
        category: seg,
        categoryLabel: cat.label,
        categoryShort: cat.short,
        categoryHub: cat.hub,
        price,
        priceNum,
        dailyCost,
        image,
        fallbackImage: fallbackSvg,
        initials: getInitials(shortName),
        description: String(hero.description || data.description || '').trim(),
        checkoutUrl,
        recommendedPlanId: recPlan?.id || 'pro',
        recommendedPlanName: recPlan?.name || 'Pro',
        recommendedPlanPrice: recPlan?.price || '$15',
        flagship: FLAGSHIP_ROUTES.has(oldRoute),
        planEligibility:
          seg === 'seo-tools' && !/ahrefs/i.test(shortName) && priceNum <= 5
            ? ['basic', 'pro', 'agency']
            : seg === 'seo-tools' || seg === 'design-tools' || seg === 'ai-writing-tools'
              ? ['pro', 'agency']
              : ['agency', 'pro'],
      };
    });

  items.sort((a, b) => {
    if (a.flagship !== b.flagship) return a.flagship ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return items;
}
 + Math.max(5, amount).toString();
}

export function formatDailyCost(numPrice) {
  if (!Number.isFinite(numPrice) || numPrice <= 0) return '$0.17/day';
  return '$' + (numPrice / 30).toFixed(2) + '/day';
}

export function recommendedPlanForTool(category, priceNum, plans = []) {
  const findPlan = id => plans.find(p => p.id === id) || null;
  if (category === 'seo-tools' && priceNum <= 5 && !/ahrefs/i.test(category)) {
    return findPlan('basic') || findPlan('pro');
  }
  if (category === 'spy-tools' || category === 'ecommerce-tools' || priceNum >= 8) {
    return findPlan('pro') || findPlan('agency');
  }
  return findPlan('pro') || findPlan('basic');
}

export function loadSettings() {
  const file = path.resolve(process.cwd(), 'content/settings.json');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

export function loadCatalog(settingsInput) {
  const settings = settingsInput || loadSettings();
  const dir = path.resolve(process.cwd(), 'content/products');
  const checkoutUrl = String(settings.paymentBaseUrl || 'https://pay.seogroupsbuytools.com').replace(/\/$/, '');
  const plans = Array.isArray(settings.plans) ? settings.plans : [];

  const items = fs
    .readdirSync(dir)
    .filter(name => name.endsWith('.json'))
    .map(name => {
      const data = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
      const oldRoute = data.route || '/';
      const route = cleanRoute(oldRoute, true);
      const seg = oldRoute.replace(/^\/|\/$/g, '').split('/')[0] || 'tools';
      const cat = CATEGORY_META[seg] || CATEGORY_META.tools;
      const hero = data.productHero || {};
      const fullTitle = String(hero.name || data.title || name).trim();
      const shortName = cleanToolName(fullTitle);
      const price = normalizeCardPrice(shortName, hero.price || '$5');
      const priceNum = parseNumericPrice(price);
      const dailyCost = formatDailyCost(priceNum);
      const rawImage = String(hero.image || '').trim();
      const isLocalPng = rawImage.startsWith('/assets/');
      const fallbackSvg = monogramDataUri(shortName);
      const image = isLocalPng ? rawImage : fallbackSvg;
      const recPlan =
        shortName.toLowerCase().includes('ahrefs') || seg === 'design-tools' || seg === 'seo-tools'
          ? plans.find(p => p.id === 'pro') || plans[0]
          : seg === 'spy-tools' || seg === 'ecommerce-tools'
            ? plans.find(p => p.id === 'agency') || plans.find(p => p.id === 'pro')
            : plans.find(p => p.id === 'basic') || plans[0];

      return {
        route,
        slug: route.replace(/^\/|\/$/g, ''),
        name: shortName,
        fullName: fullTitle,
        offerType: String(data.productData?.offerType || 'Group Buy').trim(),
        category: seg,
        categoryLabel: cat.label,
        categoryShort: cat.short,
        categoryHub: cat.hub,
        price,
        priceNum,
        dailyCost,
        image,
        fallbackImage: fallbackSvg,
        initials: getInitials(shortName),
        description: String(hero.description || data.description || '').trim(),
        checkoutUrl,
        recommendedPlanId: recPlan?.id || 'pro',
        recommendedPlanName: recPlan?.name || 'Pro',
        recommendedPlanPrice: recPlan?.price || '$15',
        flagship: FLAGSHIP_ROUTES.has(oldRoute),
        planEligibility:
          seg === 'seo-tools' && !/ahrefs/i.test(shortName) && priceNum <= 5
            ? ['basic', 'pro', 'agency']
            : seg === 'seo-tools' || seg === 'design-tools' || seg === 'ai-writing-tools'
              ? ['pro', 'agency']
              : ['agency', 'pro'],
      };
    });

  items.sort((a, b) => {
    if (a.flagship !== b.flagship) return a.flagship ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return items;
}
 + Math.max(5, amount).toString();
}

export function formatDailyCost(numPrice) {
  if (!Number.isFinite(numPrice) || numPrice <= 0) return '$0.17/day';
  return '$' + (numPrice / 30).toFixed(2) + '/day';
}

export function recommendedPlanForTool(category, priceNum, plans = []) {
  const findPlan = id => plans.find(p => p.id === id) || null;
  if (category === 'seo-tools' && priceNum <= 5 && !/ahrefs/i.test(category)) {
    return findPlan('basic') || findPlan('pro');
  }
  if (category === 'spy-tools' || category === 'ecommerce-tools' || priceNum >= 8) {
    return findPlan('pro') || findPlan('agency');
  }
  return findPlan('pro') || findPlan('basic');
}

export function loadSettings() {
  const file = path.resolve(process.cwd(), 'content/settings.json');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

export function loadCatalog(settingsInput) {
  const settings = settingsInput || loadSettings();
  const dir = path.resolve(process.cwd(), 'content/products');
  const checkoutUrl = String(settings.paymentBaseUrl || 'https://pay.seogroupsbuytools.com').replace(/\/$/, '');
  const plans = Array.isArray(settings.plans) ? settings.plans : [];

  const items = fs
    .readdirSync(dir)
    .filter(name => name.endsWith('.json'))
    .map(name => {
      const data = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
      const oldRoute = data.route || '/';
      const route = cleanRoute(oldRoute, true);
      const seg = oldRoute.replace(/^\/|\/$/g, '').split('/')[0] || 'tools';
      const cat = CATEGORY_META[seg] || CATEGORY_META.tools;
      const hero = data.productHero || {};
      const fullTitle = String(hero.name || data.title || name).trim();
      const shortName = cleanToolName(fullTitle);
      const price = String(hero.price || '$5').trim();
      const priceNum = parseNumericPrice(price);
      const dailyCost = formatDailyCost(priceNum);
      const rawImage = String(hero.image || '').trim();
      const isLocalPng = rawImage.startsWith('/assets/');
      const fallbackSvg = monogramDataUri(shortName);
      const image = isLocalPng ? rawImage : fallbackSvg;
      const recPlan =
        shortName.toLowerCase().includes('ahrefs') || seg === 'design-tools' || seg === 'seo-tools'
          ? plans.find(p => p.id === 'pro') || plans[0]
          : seg === 'spy-tools' || seg === 'ecommerce-tools'
            ? plans.find(p => p.id === 'agency') || plans.find(p => p.id === 'pro')
            : plans.find(p => p.id === 'basic') || plans[0];

      return {
        route,
        slug: route.replace(/^\/|\/$/g, ''),
        name: shortName,
        fullName: fullTitle,
        offerType: String(data.productData?.offerType || 'Group Buy').trim(),
        category: seg,
        categoryLabel: cat.label,
        categoryShort: cat.short,
        categoryHub: cat.hub,
        price,
        priceNum,
        dailyCost,
        image,
        fallbackImage: fallbackSvg,
        initials: getInitials(shortName),
        description: String(hero.description || data.description || '').trim(),
        checkoutUrl,
        recommendedPlanId: recPlan?.id || 'pro',
        recommendedPlanName: recPlan?.name || 'Pro',
        recommendedPlanPrice: recPlan?.price || '$15',
        flagship: FLAGSHIP_ROUTES.has(oldRoute),
        planEligibility:
          seg === 'seo-tools' && !/ahrefs/i.test(shortName) && priceNum <= 5
            ? ['basic', 'pro', 'agency']
            : seg === 'seo-tools' || seg === 'design-tools' || seg === 'ai-writing-tools'
              ? ['pro', 'agency']
              : ['agency', 'pro'],
      };
    });

  items.sort((a, b) => {
    if (a.flagship !== b.flagship) return a.flagship ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return items;
}
