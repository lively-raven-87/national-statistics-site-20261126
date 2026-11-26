// Arunika Stats — Indonesia figures, all dated and sourced.
// Checked November 2026 against BPS releases and the World Bank / UN
// series that republish them. A null means the source consulted had no
// figure; the site shows "—" for those instead of guessing.

var DB = {
  meta: {
    country: "Indonesia",
    updated: "26 November 2026",
    landKm2: 1904569,
    blurb: "Numbers of a nation of 284 million people, in one place.",
  },
  src: {
    pop: "BPS, SUPAS 2025 (2025 Intercensal Population Survey)",
    popSeries: "BPS via Indonesia Investments, 2021–2025",
    census: "BPS, Population Census 2020",
    gdp: "BPS, national accounts release, 5 Feb 2025 (via ANTARA)",
    gdp25: "BPS via BCA Economist, GDP Q3-2026 report",
    prices: "BPS via Indonesia Investments macro table",
    poverty: "BPS, poverty release Sep 2025",
    prov: "BPS mid-2025 population (via Wikipedia, Provinces of Indonesia)",
    rpc: "BPS, GRDP of Provinces by Industry 2021–2025, publ. 07100.26001 (via InvestinAsia)",
    tot: "BPS via Wikipedia, List of Indonesian provinces by GDP (2025)",
    trade: "Indonesia customs data 2024 (via world.customsnepal.com)",
    goods: "UN Comtrade via World Bank WITS",
    demo: "UN World Population Prospects 2024; World Bank WDI",
  },
  // [year, millions]. 2020 is the census; 2021-2025 the BPS series.
  popSeries: [[2020, 270.2], [2021, 274.0], [2022, 275.0], [2023, 277.0], [2024, 282.0], [2025, 284.67]],
  demo: {
    total25: 284.67, growth25: 1.08, medianAge: 30.4, urban: 59.4,
    workAge: 68.9, old60: 11.97, density: 150, lifeExp: 71.3, fertility: 2.13,
    ages: [["0–14 years", 23.8], ["15–64 years", 68.3], ["65+ years", 7.9]],
    islands: [["Java", 55.65], ["Sumatra", 21.88], ["Sulawesi", 7.35], ["Kalimantan", 6.21], ["Bali & Nusa Tenggara", 5.55], ["Papua", 2.01], ["Maluku", 1.18]],
  },
  // [year, real growth %, nominal GDP Rp tn, GDP per capita Rp mn]
  econ: [
    [2021, 3.69, null, null],
    [2022, 5.31, null, null],
    [2023, 5.05, 20892.4, 75.0],
    [2024, 5.03, 22139.0, 78.62],
    [2025, 5.10, 23821.1, 83.7],
  ],
  gdpUsd24: { totalTn: 1.396, pc: 4960 },
  spend24: [
    ["Household consumption", 54.0],
    ["Investment (fixed capital)", 29.1],
    ["Exports of goods & services", 22.3],
    ["Imports of goods & services", 20.5],
    ["Government consumption", 7.7],
  ],
  // [year, CPI inflation %, unemployment %, poverty %]
  prices: [
    [2021, 1.87, 6.5, 9.7],
    [2022, 5.51, 5.9, 9.6],
    [2023, 2.61, 5.3, 9.4],
    [2024, 1.57, 4.9, 8.6],
    [2025, 2.92, 4.8, 8.25],
  ],
  priceNotes: {
    cpi: "Consumer-price inflation, Dec year-on-year, BPS.",
    jobs: "Open unemployment rate (TPT), BPS. Feb 2025: 4.76%; Aug 2025: 4.85%.",
    poor: "Share of population below the national poverty line, BPS. Sep 2025: 8.25% (23.36 million people); Mar 2025: 8.47%.",
    wage: "Average monthly wage of employees, Aug 2025: Rp 3.33 million (BPS Sakernas).",
  },
  // prov: name, island group, capital, population, density/km2,
  // GRDP per capita Rp mn (2025, 2024), total GRDP Rp tn 2025 (null = no figure found).
  prov: [
    { prov: "West Java", grp: "Java", cap: "Bandung", pop: 50759000, dens: 1370, rpc25: 59.865, rpc24: 56.082, tot25: 3038.7 },
    { prov: "East Java", grp: "Java", cap: "Surabaya", pop: 42089300, dens: 876, rpc25: 80.856, rpc24: 75.770, tot25: 3403.2 },
    { prov: "Central Java", grp: "Java", cap: "Semarang", pop: 38233900, dens: 1113, rpc25: 50.824, rpc24: 47.970, tot25: 1943.2 },
    { prov: "North Sumatra", grp: "Sumatra", cap: "Medan", pop: 15785800, dens: 218, rpc25: 78.310, rpc24: 73.575, tot25: null },
    { prov: "Banten", grp: "Java", cap: "Serang", pop: 12537400, dens: 1341, rpc25: 74.673, rpc24: 70.276, tot25: 936.2 },
    { prov: "Jakarta", grp: "Java", cap: "Jakarta", pop: 10678000, dens: 16155, rpc25: 367.687, rpc24: 344.383, tot25: 3926.2 },
  ],
  // Trade values are rounded to one decimal; totals are customs data.
  trade24: {
    exp: 266, imp: 235, bal: 31, markets: 197,
    topExp: [
      ["Coal (other than anthracite/bituminous)", 24.7],
      ["Palm oil (refined fractions)", 19.6],
      ["Ferro-nickel", 15.3],
      ["Bituminous coal", 9.7],
      ["Copper ores & concentrates", 8.3],
    ],
    topImp: [
      ["Refined petroleum oils", 20.3],
      ["Crude petroleum oils", 11.1],
    ],
  },
};
