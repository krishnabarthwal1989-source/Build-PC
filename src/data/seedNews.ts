import type { MarketNewsItem } from '../types/pc.ts';

// Strictly location-neutral baseline sample briefings (no hardcoded Indian cities or markets).
// Users can tap "Refresh Live Market Radar" to fetch live Google Search-grounded updates via Gemini.
export const SEED_MARKET_NEWS: MarketNewsItem[] = [
  {
    slug: 'nvidia-ai-wafer-shift-midrange-gpu-india',
    category: 'GPU',
    signal: 'WAIT',
    headline: 'AI Accelerator Wafer Priority Keeps New GPU Launch Street Margins Elevated',
    summaryHinglish:
      'TSMC ki advanced wafer capacity ka bada hissa data-center AI chips ko ja raha hai, isliye naye GPU launches ke shuruati hafton mein retail MRP se upar rate dekhne ko mil sakte hain. Jaldi mat karo — distributor stock normal hone ka wait karna smarter rehta hai.',
    summaryEnglish:
      'Heavy TSMC advanced-node wafer demand from AI data centers often causes elevated launch-window retail margins in India. Waiting for distributor stock to stabilize usually saves several thousand rupees.',
    impactDriver: 'TSMC Wafer Allocation · AI Accelerator Demand · India Distributor Stock',
    sources: ['TechPowerUp (Reference)', 'Tom\'s Hardware (Reference)', 'Hardware Unboxed (Reference)'],
    priceTrendPct: 'Watch street margins',
    publishedAt: new Date().toISOString(),
    isLiveGrounded: false,
  },
  {
    slug: 'ddr5-hbm3e-capacity-crunch-india',
    category: 'RAM',
    signal: 'BUY_NOW',
    headline: 'Memory Fabs Prioritize HBM3E Over Consumer DRAM — DDR5-6000 32GB Value Window',
    summaryHinglish:
      'SK Hynix aur Micron apni wafer capacity HBM3E AI memory ki taraf shift kar rahe hain. Agar tum AM5 ya DDR5 build plan kar rahe ho, toh verified 32GB (2x16GB) DDR5-6000 CL30/CL36 kit abhi lena sensible hai — price upar ja sakta hai.',
    summaryEnglish:
      'Major DRAM makers continue shifting lines toward AI HBM3E stacks, which can tighten consumer DDR5 supply. Current 32GB (2x16GB) DDR5-6000 kits offer a sensible entry window if you are building soon.',
    impactDriver: 'DRAM Fab Reallocation · HBM3E AI Demand · DDR5 Spot Trend',
    sources: ['TrendForce (Reference)', 'Tom\'s Hardware (Reference)', 'Official Brand Specs'],
    priceTrendPct: 'Upward pressure risk',
    publishedAt: new Date().toISOString(),
    isLiveGrounded: false,
  },
  {
    slug: 'gen4-nvme-ssd-nand-stabilization',
    category: 'SSD',
    signal: 'BUY_NOW',
    headline: 'TLC Gen4 NVMe 1TB & 2TB Drives Offer Strong Endurance Over Budget QLC Models',
    summaryHinglish:
      '1TB TLC Gen4 NVMe drives (jaise WD SN770 ya Kingston KC3000) aur cheap QLC drives ke beech price gap kaafi kam hua hai. Thoda extra dekar TLC NVMe lena long-term reliability aur sustained speed ke liye kaafi better hota hai.',
    summaryEnglish:
      'With a modest price difference between entry QLC drives and quality TLC Gen4 NVMe models (such as WD SN770 or Kingston KC3000), choosing a TLC drive offers noticeably better sustained write speed and endurance.',
    impactDriver: 'NAND Flash Output · TLC vs QLC Endurance Margin',
    sources: ['TechPowerUp (Reference)', 'Tom\'s Hardware (Reference)', 'Manufacturer Datasheets'],
    priceTrendPct: 'Favorable TLC value',
    publishedAt: new Date().toISOString(),
    isLiveGrounded: false,
  },
  {
    slug: 'amd-ryzen-x3d-stock-tight-india',
    category: 'CPU',
    signal: 'LOW_STOCK',
    headline: '3D V-Cache Gaming CPUs See Tight Allocation & Retailer Markups',
    summaryHinglish:
      'Ryzen X3D gaming processors ki high demand ke karan kai local shops aur online listings mein MRP se upar rate maange jaate hain. Agar 1440p gaming karni hai toh Ryzen 5 7600 ya 9600X check karo — scalper premium mat do.',
    summaryEnglish:
      'High global demand for 3D V-Cache CPUs periodically triggers retail markups in India. For 1440p gaming or mixed workloads, mainstream Ryzen 5/7 non-X3D chips deliver strong value without paying scarcity premiums.',
    impactDriver: 'TSMC 3D Packaging Allocation · High Enthusiast Demand',
    sources: ['Gamers Nexus (Reference)', 'Hardware Unboxed (Reference)', 'AMD Spec Sheet'],
    priceTrendPct: 'Check against MRP',
    publishedAt: new Date().toISOString(),
    isLiveGrounded: false,
  },
  {
    slug: 'asml-euv-inr-usd-import-duty-watch',
    category: 'Macro',
    signal: 'WAIT',
    headline: 'ASML EUV Tool Costs, INR/USD Forex & 18% GST: How Indian Street Prices Form',
    summaryHinglish:
      'ASML EUV lithography equipment ki high cost next-gen chip prices badhati hai, aur India mein 18% GST + forex rate ki wajah se USD MSRP ke muqable local street price zyada hota hai. Hamesha proper GST invoice lo taaki brand warranty valid rahe.',
    summaryEnglish:
      'Leading-edge ASML lithography CapEx raises global wafer costs, while INR/USD fluctuations and 18% GST shape final Indian retail pricing. Always insist on a proper GST tax invoice for brand warranty eligibility.',
    impactDriver: 'ASML Lithography CapEx · INR/USD Forex · India 18% GST',
    sources: ['Reuters Tech (Reference)', 'SemiAnalysis (Reference)', 'India GST Guidelines'],
    priceTrendPct: 'GST & Forex Sensitive',
    publishedAt: new Date().toISOString(),
    isLiveGrounded: false,
  },
  {
    slug: 'midrange-12gb-16gb-vram-value-watch',
    category: 'GPU',
    signal: 'BUY_NOW',
    headline: '12GB & 16GB VRAM Mid-Range GPUs Pull Ahead of 8GB Cards for Modern Titles',
    summaryHinglish:
      'Naye AAA games aur 1440p textures mein 8GB VRAM jaldi fill ho jata hai. Agar budget allow kare, toh 12GB–16GB VRAM wala Radeon ya GeForce card choose karna future games ke liye zyada safe rehta hai — offline aur online dono quote compare zaroor karo.',
    summaryEnglish:
      'Modern AAA titles increasingly exceed 8GB VRAM at higher texture presets. Prioritizing 12GB–16GB GPUs when your budget permits offers better headroom across both raster gaming and creative apps.',
    impactDriver: 'Modern Game VRAM Requirements · Mid-Range Competition',
    sources: ['Hardware Unboxed (Reference)', 'TechPowerUp (Reference)', 'GPU Spec Sheets'],
    priceTrendPct: 'Best VRAM/₹ focus',
    publishedAt: new Date().toISOString(),
    isLiveGrounded: false,
  },
];
