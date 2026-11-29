// Consistent production-style 24px SVG icons for non-product UI graphics.
// Lightweight Lucide-style geometry: no emoji, invented brands or font dependencies.
const shapes = {
  tag:'<path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0l-8.17-8.17A2 2 0 0 1 2 11V4a2 2 0 0 1 2-2h7a2 2 0 0 1 1.41.59l8.18 8.18a2 2 0 0 1 0 2.64Z"/><circle cx="7.5" cy="7.5" r=".8"/>',
  access:'<rect width="18" height="14" x="3" y="4" rx="2"/><path d="M3 9h18m-12 6 2 2 4-4"/>',
  support:'<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><path d="M21 16a5 5 0 0 1-5 5h-3"/><rect width="4" height="7" x="1" y="12" rx="2"/><rect width="4" height="7" x="19" y="12" rx="2"/>',
  search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  chart:'<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16V5"/>',
  megaphone:'<path d="m3 11 18-5v12L3 13z"/><path d="M11.6 16.3a3 3 0 0 1-5.8 1L4 14"/>',
  palette:'<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 22a10 10 0 1 1 10-10c0 1.1-.9 2-2 2h-2.5a2 2 0 0 0-2 2c0 .6.3 1.1.7 1.5A2.5 2.5 0 0 1 13.5 22Z"/>',
  layers:'<path d="m12 2 9 5-9 5-9-5 9-5Zm-9 10 9 5 9-5M3 17l9 5 9-5"/>',
  shopping:'<path d="m3 3 2 2h2l3 12h10l2-10H7"/><circle cx="11" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>',
  link:'<path d="M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  more:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><path d="M6 18h7m-3.5-3.5v7M17 18h4m-2-2v4"/>',
  bulb:'<path d="M9 18h6m-6 4h6M8.7 15a7 7 0 1 1 6.6 0L15 18H9Z"/>',
  monitor:'<rect x="2" y="3" width="20" height="15" rx="2"/><path d="M8 22h8m-4-4v4M7 13l3-3 3 2 4-5"/>',
  bot:'<rect x="3" y="8" width="18" height="13" rx="3"/><path d="M12 8V4m-2 0h4M8 13h.01M16 13h.01M9 17c2 1 4 1 6 0"/>',
  shield:'<path d="m12 22 1.4-.6C18.5 19.3 21 15.8 21 11V5l-9-3-9 3v6c0 4.8 2.5 8.3 7.6 10.4Z"/><path d="m9 12 2 2 4-4"/>',
  bolt:'<path d="m13 2-9 12h8l-1 8 9-12h-8z"/>',
  devices:'<rect x="2" y="3" width="16" height="14" rx="2"/><path d="M7 21h6m-3-4v4"/><rect x="18" y="9" width="4" height="11" rx="1"/>',
  refund:'<path d="M3 12a9 9 0 1 0 2-5"/><path d="M3 3v5h5"/><path d="M12 6v12m3-9h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9"/>',
  key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9 2 2-2 2 1 1-3 3-2-2-3 3"/>',
  sliders:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3"/><circle cx="16" cy="17" r="3"/>',
  refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9A8 8 0 0 1 19 8m-1 7A8 8 0 0 1 5 16"/>',
  chat:'<path d="M21 11.5A8.5 8.5 0 0 1 12.5 20a9 9 0 0 1-4-.9L3 21l1.9-5.5a8.5 8.5 0 1 1 16.1-4Z"/><path d="M8 12h8"/>',
  credit:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 10h20M6 16h4"/>',
  wallet:'<rect x="2" y="5" width="20" height="16" rx="2"/><path d="M2 9h20M17 14h.01"/>',
  rocket:'<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2"/><path d="m12 15-3 3-4-4 3-3c2-2 5-4 12-7 0 7-2 10-8 11Z"/><circle cx="15" cy="9" r="2"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  crown:'<path d="m2 8 5 4 5-7 5 7 5-4-2 11H4Z"/><path d="M4 22h16"/>',
  check:'<path d="m20 6-11 11-5-5"/>',
  info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10h.01"/>'
};
const aliases={price:'tag',access:'access',support:'support',seo:'search',writing:'file',write:'file',headset:'support',advertising:'megaphone',design:'palette',ecommerce:'shopping',keywords:'search',backlinks:'link',basic:'wallet',pro:'rocket',agency:'users'};
export const iconBody=(name)=>{
  const key=aliases[name]||name;
  if(!shapes[key])throw new Error('Unknown non-product UI icon '+name);
  return shapes[key];
};
export const uiIcon=(name, size=24)=>'<svg class="sgbt-ui-icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+iconBody(name)+'</svg>';
