import { uiIcon } from './home-ui-icons.js';
// Approved homepage-only "How Group Buy SEO Tools Work" section.
// Keep imported CMS HTML intact; inject this section at build time.
// All customer instructions point to existing published pages and checkout.
export function buildHowItWorksSection() {
  const icons = [uiIcon('layers',68),uiIcon('credit',68),uiIcon('monitor',68)];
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
