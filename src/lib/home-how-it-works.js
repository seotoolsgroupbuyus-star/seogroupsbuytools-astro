// Approved homepage-only "How Group Buy SEO Tools Work" section.
// Keep imported CMS HTML intact; inject this section at build time.
// All customer instructions point to existing published pages and checkout.
export function buildHowItWorksSection() {
  const icons = [
    '<svg viewBox="0 0 96 96" role="img" aria-label="SEO tool selection"><defs><linearGradient id="hiw-stack" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#86b8ff"/><stop offset="1" stop-color="#0753eb"/></linearGradient></defs><path d="M13 37 48 21 83 37 48 55Z" fill="url(#hiw-stack)"/><path d="m13 49 35 18 35-18" fill="none" stroke="#0753eb" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="m13 61 35 18 35-18" fill="none" stroke="#164ec6" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 96 96" role="img" aria-label="Secure payment"><defs><linearGradient id="hiw-card" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#5ba6ff"/><stop offset="1" stop-color="#0335be"/></linearGradient></defs><rect x="11" y="23" width="69" height="51" rx="9" fill="url(#hiw-card)"/><path d="M11 37h69" stroke="#062d88" stroke-width="9"/><g fill="#fff"><rect x="22" y="53" width="9" height="7" rx="2"/><rect x="35" y="53" width="9" height="7" rx="2"/><rect x="22" y="64" width="22" height="3" rx="1.5"/></g><path d="m66 45 14 4v12c0 11-7 18-14 22-7-4-14-11-14-22V49Z" fill="#0bc779" stroke="#fff" stroke-width="2"/><path d="m59 62 5 5 10-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 96 96" role="img" aria-label="Access your tools"><rect x="13" y="20" width="70" height="49" rx="6" fill="#0937a5"/><rect x="19" y="26" width="58" height="37" rx="2" fill="#eaf3ff"/><path d="M7 72h82l-8 8H15Z" fill="#3562c0"/><circle cx="48" cy="46" r="14" fill="#05bd70"/><path d="m41 46 5 5 10-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  ];
  const steps = [
    { number: '01', heading: 'Choose Your Tool', description: 'Explore SEO, design and AI tools. Check the plan and usage limits before ordering.', icon: icons[0] },
    { number: '02', heading: 'Complete Payment', description: 'Select a plan and continue to our payment portal to complete your order.', icon: icons[1] },
    { number: '03', heading: 'Access Your Tools', description: 'Follow your account setup instructions. Some tools require an extension or dashboard access.', icon: icons[2] }
  ];

  return `<section class="sgbt-hiw" id="how-group-buy-works" aria-labelledby="sgbt-hiw-heading">
    <div class="sgbt-hiw__wash sgbt-hiw__wash--top" aria-hidden="true"></div>
    <div class="sgbt-hiw__wash sgbt-hiw__wash--bottom" aria-hidden="true"></div>
    <div class="sgbt-hiw__inner">
      <div class="sgbt-hiw__heading">
        <p class="sgbt-hiw__eyebrow"><span class="sgbt-hiw__dot" aria-hidden="true"></span> GET STARTED IN 3 STEPS</p>
        <h2 id="sgbt-hiw-heading">How Group Buy <span>SEO Tools</span> Work</h2>
        <p class="sgbt-hiw__lead">Choose a tool, check your plan, and use your account to get started.</p>
      </div>
      <div class="sgbt-hiw__grid">
        ${steps.map((step, i) => `<article class="sgbt-hiw__step" style="--step-index:${i}">
          <div class="sgbt-hiw__rule" aria-hidden="true"></div>
          <div class="sgbt-hiw__number" aria-hidden="true">${step.number}</div>
          <h3>${step.heading}</h3>
          <p>${step.description}</p>
          <div class="sgbt-hiw__icon" aria-hidden="true">${step.icon}</div>
        </article>`).join('')}
      </div>
      <div class="sgbt-hiw__actions">
        <a class="sgbt-hiw__button" href="/tools/">Explore All Tools <span aria-hidden="true">→</span></a>
        <a class="sgbt-hiw__secondary" href="/how-it-works/">See How It Works <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </section>`;
}
