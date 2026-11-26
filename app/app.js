// Arunika Stats — single-page app, hash routing, inline SVG charts.
// Classic scripts (no modules: file:// blocks module CORS). Reads DB in data.js.
var page = document.getElementById("page");
var links = Array.prototype.slice.call(document.querySelectorAll("#siteNav a"));
var menuButton = document.getElementById("menuButton");
var siteNav = document.getElementById("siteNav");

menuButton.addEventListener("click", function () {
  var open = siteNav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});

function num(n, d) {
  return n.toLocaleString("en-US", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
}
function rp(n) { return "Rp " + num(n); }
function html(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function findYear(rows, y) {
  for (var i = 0; i < rows.length; i++) if (rows[i][0] === y) return rows[i];
  return null;
}

/* ----- SVG charts ----- */

function drawBars(points, opt) {
  // points: [[label, value, alt?]]; vertical bars with value labels on top.
  var W = 600, H = opt.h || 240, left = 44, bottom = 28, top = 24;
  var vals = points.map(function (p) { return p[1]; });
  var ceil = (opt.ceil || Math.max.apply(null, vals) * 1.12);
  var inner = W - left - 12, slot = inner / points.length;
  var bw = Math.min(58, slot * 0.6);
  var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + html(opt.title || "Bar chart") + '">';
  [0, 0.25, 0.5, 0.75, 1].forEach(function (f) {
    var y = top + (H - top - bottom) * (1 - f);
    out += '<line class="rule" x1="' + left + '" y1="' + y.toFixed(1) + '" x2="' + (W - 8) + '" y2="' + y.toFixed(1) + '"/>';
    out += '<text x="' + (left - 5) + '" y="' + (y + 4).toFixed(1) + '" font-size="10" text-anchor="end">' + opt.fmt(ceil * f) + '</text>';
  });
  points.forEach(function (p, i) {
    var h = (H - top - bottom) * p[1] / ceil;
    var x = left + i * slot + (slot - bw) / 2;
    var y = H - bottom - h;
    out += '<rect class="stick' + (p[2] ? ' alt' : '') + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(h, 1).toFixed(1) + '" rx="3"/>';
    out += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" font-size="11" font-weight="700" text-anchor="middle">' + opt.fmt(p[1]) + '</text>';
    out += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 9) + '" font-size="11" text-anchor="middle">' + p[0] + '</text>';
  });
  out += '<line class="base" x1="' + left + '" y1="' + (H - bottom) + '" x2="' + (W - 8) + '" y2="' + (H - bottom) + '"/>';
  return out + "</svg>";
}

function drawHbars(points, opt) {
  // points: [[label, value]]; horizontal bars with the value at the end.
  var W = 600, rowH = 36, labW = 196, tail = 64;
  var H = points.length * rowH + 14;
  var ceil = opt.ceil || 100;
  var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + html(opt.title || "Horizontal bar chart") + '">';
  points.forEach(function (p, i) {
    var y = 7 + i * rowH;
    var w = (W - labW - tail) * p[1] / ceil;
    out += '<text x="' + (labW - 8) + '" y="' + (y + 18) + '" font-size="12" text-anchor="end">' + p[0] + '</text>';
    out += '<rect class="stick' + (p[2] ? ' alt' : '') + '" x="' + labW + '" y="' + (y + 3) + '" width="' + Math.max(w, 2).toFixed(1) + '" height="20" rx="4"/>';
    out += '<text x="' + (labW + w + 7).toFixed(1) + '" y="' + (y + 18) + '" font-size="12" font-weight="700">' + opt.fmt(p[1]) + '</text>';
  });
  return out + "</svg>";
}

/* ----- Shared pieces ----- */

function banner(title, lede) {
  return '<section class="banner"><h1>' + title + '</h1><p class="standfirst">' + lede + '</p></section>';
}
function statCard(lab, val, det, warm) {
  return '<div class="stat' + (warm ? ' warm' : '') + '"><div class="lab">' + lab + '</div><div class="num">' + val + '</div><div class="det">' + det + '</div></div>';
}
function srcBox(text) {
  return '<div class="srcbox"><strong>Sources.</strong> ' + text + '</div>';
}
function yearPicker(id, years, sel) {
  var opts = years.map(function (y) {
    return '<option value="' + y + '"' + (y === sel ? ' selected' : '') + '>' + y + '</option>';
  }).join("");
  return '<label for="' + id + '">Year</label><select id="' + id + '">' + opts + '</select>';
}
function paintYearCards(hostId, build) {
  var sel = document.getElementById("yearSel");
  var paint = function () { document.getElementById(hostId).innerHTML = build(Number(sel.value)); };
  sel.addEventListener("change", paint);
  paint();
}

/* ----- Overview ----- */

function viewOverview() {
  var yrs = DB.econ.map(function (r) { return r[0]; });
  page.innerHTML = banner("Indonesia in numbers",
    DB.meta.blurb + " Population, economy, prices, work and regions — every figure with its year and source, updated " + DB.meta.updated + ".") +
    '<div class="toolbar">' + yearPicker("yearSel", yrs, 2025) +
    '<span class="mini">Switch the year to see that year\u2019s headline figures.</span></div>' +
    '<div class="stats" id="yearStats"></div>' +
    '<div class="pair">' +
      '<div class="panel"><h3>Population, 2020–2025 (millions)</h3><div id="cPop"></div>' +
      '<p class="mini">2020 census 270.2m; 2025 SUPAS 284.67m. Source: ' + DB.src.popSeries + '; ' + DB.src.census + '.</p></div>' +
      '<div class="panel"><h3>Real GDP growth, 2021–2025 (% per year)</h3><div id="cGdp"></div>' +
      '<p class="mini">Source: ' + DB.src.gdp + '; 2025: ' + DB.src.gdp25 + '.</p></div>' +
    '</div>' +
    '<h2>At a glance</h2><div class="stats">' +
    statCard("Median age", '30.4 <small>years</small>', "UN World Population Prospects, 2025") +
    statCard("Urban share", '59.4<small>%</small>', "World Bank WDI, 2025") +
    statCard("Life expectancy", '71.3 <small>years</small>', "World Bank WDI, 2024") +
    statCard("Poverty rate", '8.25<small>%</small>', "BPS, September 2025") +
    statCard("Unemployment", '4.8<small>%</small>', "BPS open unemployment rate, 2025") +
    statCard("Trade balance 2024", '+US$31<small> bn</small>', "Exports US$266bn, imports US$235bn") +
    '</div>' +
    '<div class="tip"><strong>Where to look:</strong> <a href="#/population">Population</a> for age and island spread, ' +
    '<a href="#/economy">Economy</a> for GDP and trade, <a href="#/prices">Prices &amp; Work</a> for inflation, wages and poverty, ' +
    'and <a href="#/regions">Regions</a> for the six largest provinces, sortable and searchable.</div>' +
    srcBox("Population: " + DB.src.pop + ". GDP: " + DB.src.gdp + ". Prices &amp; poverty: " + DB.src.prices + ". Trade: " + DB.src.trade + ".");

  document.getElementById("cPop").innerHTML = drawBars(
    DB.popSeries.map(function (r) { return [String(r[0]), r[1]]; }),
    { title: "Population 2020 to 2025", fmt: function (v) { return num(v, 0); }, ceil: 320 });
  document.getElementById("cGdp").innerHTML = drawBars(
    DB.econ.map(function (r) { return [String(r[0]), r[1], r[0] === 2025]; }),
    { title: "GDP growth 2021 to 2025", fmt: function (v) { return num(v, 2) + "%"; }, ceil: 6 });

  paintYearCards("yearStats", function (y) {
    var pop = findYear(DB.popSeries, y);
    var eco = findYear(DB.econ, y);
    var pr = findYear(DB.prices, y);
    return statCard("Population", pop ? num(pop[1], 2) + ' <small>million</small>' : "—", pop ? (y === 2025 ? "BPS SUPAS 2025" : "BPS series") : "No figure") +
      statCard("GDP (nominal)", eco && eco[2] ? rp(eco[2]) + ' <small>trillion</small>' : "—", eco && eco[2] ? "BPS national accounts" : "Nominal GDP published from 2023") +
      statCard("GDP growth", num(eco[1], 2) + "<small>%</small>", "Real growth year-on-year, BPS") +
      statCard("GDP per capita", eco && eco[3] ? "Rp " + num(eco[3], 1) + ' <small>million</small>' : "—", eco && eco[3] ? "BPS, current prices" : "Published from 2023") +
      statCard("Inflation", num(pr[1], 2) + "<small>%</small>", "CPI, Dec year-on-year, BPS") +
      statCard("Poverty rate", num(pr[3], 2) + "<small>%</small>", "BPS national poverty line");
  });
}

/* ----- Population ----- */

function viewPopulation() {
  var d = DB.demo;
  page.innerHTML = banner("Population",
    'Indonesia had <strong>284.67 million people in 2025</strong> (BPS SUPAS 2025), growing 1.08% a year — the world\u2019s fourth-largest population, spread over 17,000 islands.') +
    '<div class="stats">' +
    statCard("Population 2025", '284.67 <small>million</small>', "BPS SUPAS 2025") +
    statCard("Growth", '1.08<small>% / yr</small>', "BPS SUPAS 2025") +
    statCard("Density", '~150 <small>/ km²</small>', "World Bank, 2024") +
    statCard("Median age", '30.4 <small>years</small>', "UN WPP 2024, 2025") +
    statCard("Working age (15–64)", '68.9<small>%</small>', "BPS SUPAS 2025") +
    statCard("Aged 60+", '11.97<small>%</small>', "BPS SUPAS 2025 — an ageing society") +
    '</div>' +
    '<div class="pair">' +
      '<div class="panel"><h3>Population by year (millions)</h3><div id="cPop"></div>' +
      '<p class="mini">2020 census; 2021–2025 BPS series. Source: ' + DB.src.popSeries + '.</p></div>' +
      '<div class="panel"><h3>Age structure (% of population)</h3><div id="cAge"></div>' +
      '<p class="mini">CIA World Factbook 2025 est.; 65+ is the residual. Fertility 2.13 children per woman (BPS SUPAS 2025).</p></div>' +
    '</div>' +
    '<h2>Where people live</h2>' +
    '<div class="panel"><h3>Share of population by island group, 2025 (%)</h3><div id="cIsl"></div>' +
    '<p class="mini">BPS / Dukcapil distribution, 2025. Java holds 55.65% of Indonesians on about 7% of the land.</p></div>' +
    '<p>Java\u2019s dominance shapes everything else: the six largest provinces are all on Java except North Sumatra, and Jakarta\u2019s density — 16,155 people per km² — is more than a hundred times the national average.</p>' +
    srcBox("Population: " + DB.src.pop + "; " + DB.src.popSeries + "; " + DB.src.census + ". Age and median age: " + DB.src.demo + ".");

  document.getElementById("cPop").innerHTML = drawBars(
    DB.popSeries.map(function (r) { return [String(r[0]), r[1]]; }),
    { title: "Population 2020 to 2025", fmt: function (v) { return num(v, 0); }, ceil: 320 });
  document.getElementById("cAge").innerHTML = drawHbars(
    d.ages.map(function (a) { return [a[0], a[1]]; }),
    { title: "Age structure", fmt: function (v) { return num(v, 1) + "%"; } });
  document.getElementById("cIsl").innerHTML = drawHbars(
    d.islands.map(function (a) { return [a[0], a[1]]; }),
    { title: "Population share by island", fmt: function (v) { return num(v, 2) + "%"; } });
}

/* ----- Economy ----- */

function viewEconomy() {
  var yrs = DB.econ.map(function (r) { return r[0]; });
  var t = DB.trade24;
  page.innerHTML = banner("Economy",
    'Indonesia\u2019s economy was worth <strong>Rp 22,139 trillion in 2024</strong> (US$1.40 trillion) and grew <strong>5.03%</strong> in real terms — Southeast Asia\u2019s largest economy, and the world\u2019s 16th largest by nominal GDP.') +
    '<div class="toolbar">' + yearPicker("yearSel", yrs, 2025) +
    '<span class="mini">Switch the year to see that year\u2019s GDP figures.</span></div>' +
    '<div class="stats" id="yearStats"></div>' +
    '<div class="pair">' +
      '<div class="panel"><h3>Real GDP growth (% per year)</h3><div id="cGrowth"></div>' +
      '<p class="mini">Source: ' + DB.src.gdp + '; 2025: ' + DB.src.gdp25 + '.</p></div>' +
      '<div class="panel"><h3>Nominal GDP (Rp trillion)</h3><div id="cNom"></div>' +
      '<p class="mini">BPS national accounts. 2023: Rp 20,892tn; 2024: Rp 22,139tn; 2025: Rp 23,821tn.</p></div>' +
    '</div>' +
    '<h2>What the economy is made of</h2>' +
    '<div class="panel"><h3>GDP by expenditure, 2024 (% of GDP)</h3><div id="cExp"></div>' +
    '<p class="mini">BPS via BCA Economist. Household consumption is more than half of GDP.</p></div>' +
    '<h2>Trade in goods, 2024</h2><div class="stats">' +
    statCard("Exports", 'US$266 <small>bn</small>', "Customs data, 2024") +
    statCard("Imports", 'US$235 <small>bn</small>', "Customs data, 2024") +
    statCard("Trade balance", '+US$31 <small>bn</small>', "Surplus; 197 export markets") +
    '</div>' +
    '<h3>Top export products, 2024 (US$ bn)</h3>' +
    '<div class="tbl-scroll"><table><thead><tr><th>Product</th><th class="r">Exports (US$ bn)</th></tr></thead><tbody>' +
    t.topExp.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="r">' + num(r[1], 1) + '</td></tr>'; }).join("") +
    '</tbody></table></div>' +
    '<p class="mini">Source: ' + DB.src.goods + '. Coal and palm oil lead exports; the largest import is refined petroleum oils (US$20.3bn), followed by crude petroleum (US$11.1bn).</p>' +
    srcBox("GDP: " + DB.src.gdp + "; " + DB.src.gdp25 + ". Trade: " + DB.src.trade + "; " + DB.src.goods + ".");

  document.getElementById("cGrowth").innerHTML = drawBars(
    DB.econ.map(function (r) { return [String(r[0]), r[1]]; }),
    { title: "GDP growth 2021 to 2025", fmt: function (v) { return num(v, 2) + "%"; }, ceil: 6 });
  document.getElementById("cNom").innerHTML = drawBars(
    DB.econ.filter(function (r) { return r[2]; }).map(function (r) { return [String(r[0]), r[2]]; }),
    { title: "Nominal GDP 2023 to 2025", fmt: function (v) { return num(v, 0); }, ceil: 26000 });
  document.getElementById("cExp").innerHTML = drawHbars(
    DB.spend24.map(function (r) { return [r[0], r[1]]; }),
    { title: "GDP by expenditure 2024", fmt: function (v) { return num(v, 1) + "%"; } });

  paintYearCards("yearStats", function (y) {
    var eco = findYear(DB.econ, y);
    var pop = findYear(DB.popSeries, y);
    return statCard("Nominal GDP", eco[2] ? rp(eco[2]) + ' <small>trillion</small>' : "—", eco[2] ? "BPS, current prices" : "Published from 2023") +
      statCard("Real growth", num(eco[1], 2) + "<small>%</small>", "Year-on-year, BPS") +
      statCard("GDP per capita", eco[3] ? "Rp " + num(eco[3], 1) + ' <small>million</small>' : "—", eco[3] ? "BPS, current prices" : "Published from 2023") +
      statCard("Population", pop ? num(pop[1], 2) + ' <small>million</small>' : "—", "BPS") +
      statCard("GDP per capita (US$)", y === 2024 ? "US$" + num(DB.gdpUsd24.pc) : "—", y === 2024 ? "BPS" : "US$ figure not published for 2025") +
      statCard("World rank", y === 2024 ? '16th <small>by GDP</small>' : "—", "Nominal GDP, 2024");
  });
}

/* ----- Prices & Work ----- */

function viewPrices() {
  var yrs = DB.prices.map(function (r) { return r[0]; });
  page.innerHTML = banner("Prices & work",
    'Inflation, jobs and poverty — the figures that decide what money buys. Inflation was <strong>2.92% in 2025</strong> (Dec year-on-year, BPS) and the poverty rate fell to <strong>8.25%</strong> in September 2025, the lowest in two decades.') +
    '<div class="toolbar">' + yearPicker("yearSel", yrs, 2025) +
    '<span class="mini">Switch the year to see that year\u2019s prices, jobs and poverty figures.</span></div>' +
    '<div class="stats" id="yearStats"></div>' +
    '<div class="pair">' +
      '<div class="panel"><h3>Inflation, CPI (% per year)</h3><div id="cInf"></div>' +
      '<p class="mini">' + DB.priceNotes.cpi + '</p></div>' +
      '<div class="panel"><h3>Unemployment (% of labour force)</h3><div id="cUn"></div>' +
      '<p class="mini">' + DB.priceNotes.jobs + '</p></div>' +
    '</div>' +
    '<div class="panel"><h3>Poverty rate (% of population)</h3><div id="cPov"></div>' +
    '<p class="mini">' + DB.priceNotes.poor + '</p></div>' +
    '<div class="tip"><strong>Wages.</strong> ' + DB.priceNotes.wage + ' Most jobs are informal — about 58% of workers had no contract or social protection in August 2025 (BPS Sakernas) — so the headline unemployment rate understates slack in the labour market.</div>' +
    srcBox("All series: " + DB.src.prices + ". Poverty detail: " + DB.src.poverty + ".");

  document.getElementById("cInf").innerHTML = drawBars(
    DB.prices.map(function (r) { return [String(r[0]), r[1], r[0] === 2022]; }),
    { title: "Inflation 2021 to 2025", fmt: function (v) { return num(v, 2) + "%"; }, ceil: 6.5 });
  document.getElementById("cUn").innerHTML = drawBars(
    DB.prices.map(function (r) { return [String(r[0]), r[2]]; }),
    { title: "Unemployment 2021 to 2025", fmt: function (v) { return num(v, 1) + "%"; }, ceil: 8 });
  document.getElementById("cPov").innerHTML = drawBars(
    DB.prices.map(function (r) { return [String(r[0]), r[3]]; }),
    { title: "Poverty 2021 to 2025", fmt: function (v) { return num(v, 2) + "%"; }, ceil: 12 });

  paintYearCards("yearStats", function (y) {
    var pr = findYear(DB.prices, y);
    var eco = findYear(DB.econ, y);
    return statCard("Inflation (CPI)", num(pr[1], 2) + "<small>%</small>", "Dec year-on-year, BPS") +
      statCard("Unemployment", num(pr[2], 1) + "<small>%</small>", "Open unemployment rate (TPT), BPS") +
      statCard("Poverty rate", num(pr[3], 2) + "<small>%</small>", "BPS national poverty line") +
      statCard("GDP growth", num(eco[1], 2) + "<small>%</small>", "Real, BPS — for context");
  });
}

/* ----- Regions ----- */

var TBL = { key: "pop", dir: -1, grp: "All", q: "" };

function viewRegions() {
  page.innerHTML = banner("Regions",
    'Indonesia has 38 provinces. These six are the largest by population — together <strong>170.1 million people, about 60% of the country</strong>. Sort any column, filter by island group, or search by name.') +
    '<div class="toolbar">' +
    '<label for="qSearch">Search</label>' +
    '<input type="search" id="qSearch" placeholder="Province or capital…" value="' + html(TBL.q) + '" aria-label="Search provinces">' +
    '<span class="chips" id="grpChips">' +
    ["All", "Java", "Sumatra"].map(function (g) {
      return '<button class="chip' + (TBL.grp === g ? " on" : "") + '" data-grp="' + g + '">' + g + '</button>';
    }).join("") +
    '</span><span class="mini" id="rowMeta"></span></div>' +
    '<div class="tbl-scroll"><table id="provTable"><thead><tr>' +
    '<th><button data-k="prov">Province</button></th>' +
    '<th><button data-k="grp">Island group</button></th>' +
    '<th><button data-k="cap">Capital</button></th>' +
    '<th class="r"><button data-k="pop">Population 2025</button></th>' +
    '<th class="r"><button data-k="dens">Density /km²</button></th>' +
    '<th class="r"><button data-k="rpc25">GRDP / capita 2025</button></th>' +
    '<th class="r"><button data-k="tot25">Total GRDP 2025</button></th>' +
    '</tr></thead><tbody id="provRows"></tbody><tfoot id="provTotal"></tfoot></table></div>' +
    '<p class="mini">GRDP per capita in Rp million per person; total GRDP in Rp trillion, current prices, 2025. Population is BPS mid-2025. Click a column heading to sort.</p>' +
    '<div id="noMatch"></div>' +
    '<div class="panel"><h3>Population of the six largest provinces (millions)</h3><div id="cProv"></div>' +
    '<p class="mini">BPS mid-2025 population. West Java alone has more people than Spain.</p></div>' +
    '<div class="tip"><strong>Richest per person, poorest per person.</strong> Jakarta\u2019s GRDP per capita (Rp 367.7 million, 2025) is more than seven times Central Java\u2019s (Rp 50.8 million). GRDP per capita measures output per resident, not household income — Jakarta\u2019s figure counts commuters\u2019 output too.</div>' +
    srcBox("Population &amp; density: " + DB.src.prov + ". GRDP per capita: " + DB.src.rpc + " (2024 preliminary, 2025 very preliminary). Total GRDP: " + DB.src.tot + "; North Sumatra\u2019s 2025 total was not in the sources checked, so it is shown as —.");

  var drawTable = function () {
    var q = TBL.q.trim().toLowerCase();
    var rows = DB.prov.filter(function (p) {
      return (TBL.grp === "All" || p.grp === TBL.grp) &&
        (!q || p.prov.toLowerCase().indexOf(q) !== -1 || p.cap.toLowerCase().indexOf(q) !== -1);
    });
    var k = TBL.key, d = TBL.dir;
    rows = rows.slice().sort(function (a, b) {
      var av = a[k], bv = b[k];
      if (av === null) return 1;
      if (bv === null) return -1;
      return (av < bv ? -1 : av > bv ? 1 : 0) * d;
    });
    var popSum = rows.reduce(function (s, p) { return s + p.pop; }, 0);
    document.getElementById("provRows").innerHTML = rows.map(function (p) {
      return '<tr><td><strong>' + p.prov + '</strong></td><td>' + p.grp + '</td><td>' + p.cap + '</td>' +
        '<td class="r">' + num(p.pop) + '</td><td class="r">' + num(p.dens) + '</td>' +
        '<td class="r">' + num(p.rpc25, 3) + '</td>' +
        '<td class="r">' + (p.tot25 ? num(p.tot25, 1) : "—") + '</td></tr>';
    }).join("");
    document.getElementById("provTotal").innerHTML =
      '<tr><td colspan="3">Shown total</td><td class="r">' + num(popSum) + '</td><td class="r"></td><td class="r"></td><td class="r"></td></tr>';
    document.getElementById("rowMeta").textContent =
      rows.length + " of " + DB.prov.length + " provinces · " + num(popSum / (DB.demo.total25 * 1e6) * 100, 1) + "% of Indonesia";
    document.getElementById("noMatch").innerHTML = rows.length === 0
      ? '<div class="none">No province matches \u201c' + html(TBL.q) + '\u201d. Clear the search to see all six.</div>' : "";
  };

  Array.prototype.forEach.call(document.querySelectorAll("#provTable [data-k]"), function (btn) {
    btn.addEventListener("click", function () {
      var k = btn.getAttribute("data-k");
      if (TBL.key === k) TBL.dir *= -1;
      else { TBL.key = k; TBL.dir = (k === "prov" || k === "grp" || k === "cap") ? 1 : -1; }
      drawTable();
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("#grpChips .chip"), function (chip) {
    chip.addEventListener("click", function () {
      TBL.grp = chip.getAttribute("data-grp");
      Array.prototype.forEach.call(document.querySelectorAll("#grpChips .chip"), function (x) {
        x.classList.toggle("on", x === chip);
      });
      drawTable();
    });
  });
  document.getElementById("qSearch").addEventListener("input", function (ev) {
    TBL.q = ev.target.value;
    drawTable();
  });
  drawTable();

  document.getElementById("cProv").innerHTML = drawHbars(
    DB.prov.slice().sort(function (a, b) { return b.pop - a.pop; })
      .map(function (p) { return [p.prov, p.pop / 1e6]; }),
    { title: "Largest provinces by population", fmt: function (v) { return num(v, 1) + "m"; }, ceil: 55 });
}

/* ----- Router ----- */

var PAGES = {
  overview: viewOverview,
  population: viewPopulation,
  economy: viewEconomy,
  prices: viewPrices,
  regions: viewRegions,
};

function show() {
  var name = location.hash.replace(/^#\/?/, "").split("?")[0] || "overview";
  if (!PAGES[name]) name = "overview";
  links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-page") === name); });
  siteNav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  PAGES[name]();
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", show);
show();
