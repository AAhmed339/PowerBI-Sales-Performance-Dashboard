"use strict";

const COLORS = { category: ["#1F7A4D", "#C08A1E", "#2F5D9E"], region: ["#1F7A4D", "#C08A1E", "#2F5D9E", "#B24A6E"] };
const SVGNS = "http://www.w3.org/2000/svg";

const I18N = {
  en: {
    eyebrow: "Sales Performance · 2014–2017", title: "Revenue & Sales Team Ledger",
    f_year: "Year", f_region: "Region", f_category: "Category", f_ctype: "Customer type", reset: "Reset", all: "All",
    loading: "Loading sales data…", error: "The sales data could not be loaded. Refresh the page or open it through a web server.",
    trend: "Monthly sales trend", subcat: "Sales by sub-category", reps: "Sales reps against annual target",
    region: "Sales by region", customers: "Customer analytics", weekday: "Sales by order weekday",
    weekday_sub: "Friday and Saturday form the weekend, as in the Power BI model.",
    show_table: "Show table", hide_table: "Show chart",
    k_sales: "Total sales", k_profit: "Profit value", k_orders: "Orders", k_customers: "Customers",
    k_aov: "Avg. order value", k_returns: "Return rate", k_ship: "Avg. days to ship",
    vs: "vs", no_prev: "No prior year in data", trend_all: "All years, by month", trend_year: "{y} compared with {p}",
    reps_sub: "Target = annual target × {n} selected year(s).", reps_filtered: " Region, category or customer filters narrow sales but not targets.",
    of_target: "of target", sales: "Sales", target: "Target", share: "Share", profit: "Profit value", qty: "Units",
    sub_category: "Sub-category", ctype_title: "By customer type", pay_title: "By payment method", orders: "Orders",
    foot_note: "Figures are computed from Sales.xlsx with the same calculated columns as the Power BI model. Total Sales = price × quantity − discount + profit + tax + shipping.",
    by: "Built by", source: "Source code", weekend: "Weekend",
    repeat: "Repeat customers", top_decile: "Sales from top 10% of customers", orders_per_cust: "Orders per customer", top_customers: "Top customers",
  },
  ar: {
    eyebrow: "أداء المبيعات · 2014–2017", title: "سجل الإيرادات وفريق المبيعات",
    f_year: "السنة", f_region: "المنطقة", f_category: "الفئة", f_ctype: "نوع العميل", reset: "إعادة الضبط", all: "الكل",
    loading: "جارٍ تحميل بيانات المبيعات…", error: "تعذّر تحميل بيانات المبيعات. حدّث الصفحة أو افتحها عبر خادم ويب.",
    trend: "اتجاه المبيعات الشهري", subcat: "المبيعات حسب الفئة الفرعية", reps: "مندوبو المبيعات مقابل الهدف السنوي",
    region: "المبيعات حسب المنطقة", customers: "تحليل العملاء", weekday: "المبيعات حسب يوم الطلب",
    weekday_sub: "الجمعة والسبت هما عطلة نهاية الأسبوع، كما في نموذج Power BI.",
    show_table: "عرض الجدول", hide_table: "عرض الرسم",
    k_sales: "إجمالي المبيعات", k_profit: "قيمة الربح", k_orders: "الطلبات", k_customers: "العملاء",
    k_aov: "متوسط قيمة الطلب", k_returns: "نسبة المرتجعات", k_ship: "متوسط أيام الشحن",
    vs: "مقابل", no_prev: "لا توجد سنة سابقة في البيانات", trend_all: "كل السنوات، شهريًا", trend_year: "{y} مقارنة بـ {p}",
    reps_sub: "الهدف = الهدف السنوي × {n} سنة مختارة.", reps_filtered: " فلاتر المنطقة والفئة ونوع العميل تحدّ المبيعات دون الأهداف.",
    of_target: "من الهدف", sales: "المبيعات", target: "الهدف", share: "الحصة", profit: "قيمة الربح", qty: "الوحدات",
    sub_category: "الفئة الفرعية", ctype_title: "حسب نوع العميل", pay_title: "حسب طريقة الدفع", orders: "الطلبات",
    foot_note: "الأرقام محسوبة من Sales.xlsx بنفس الأعمدة المحسوبة في نموذج Power BI. إجمالي المبيعات = السعر × الكمية − الخصم + الربح + الضريبة + الشحن.",
    by: "إعداد", source: "الشيفرة المصدرية", weekend: "عطلة",
    repeat: "العملاء المتكررون", top_decile: "حصة أعلى 10% من العملاء", orders_per_cust: "الطلبات لكل عميل", top_customers: "أعلى العملاء",
  },
};

const VALUES_AR = {
  Central: "الوسطى", East: "الشرقية", South: "الجنوبية", West: "الغربية",
  Furniture: "الأثاث", "Office Supplies": "المستلزمات المكتبية", Technology: "التقنية",
  Online: "إلكتروني", Retail: "تجزئة", Cash: "نقدًا", "Credit Card": "بطاقة ائتمان",
  Accessories: "الإكسسوارات", Appliances: "الأجهزة المنزلية", Art: "أدوات فنية", Binders: "الملفات", Bookcases: "خزائن الكتب",
  Chairs: "الكراسي", Copiers: "آلات النسخ", Envelopes: "الأظرف", Fasteners: "المثبتات", Furnishings: "المفروشات",
  Labels: "الملصقات", Machines: "الآلات", Paper: "الورق", Phones: "الهواتف", Storage: "التخزين", Supplies: "المستلزمات", Tables: "الطاولات",
};
const MONTHS = { en: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
  ar: ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"] };
const DAYS = { en: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"], ar: ["الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت","الأحد"] };
const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5]; // Sunday first

const state = { lang: localStorage.getItem("lang") || "en", year: "all", region: "all", category: "all", ctype: "all", showTable: false };
let DATA = null;
let F = {};

const t = (k) => I18N[state.lang][k] ?? k;
const v = (s) => (state.lang === "ar" && VALUES_AR[s]) || s;
const locale = () => (state.lang === "ar" ? "ar-SA-u-nu-latn" : "en-US");
const fmtNum = (n, d = 0) => n.toLocaleString(locale(), { maximumFractionDigits: d, minimumFractionDigits: d });
function fmtShort(n) {
  const a = Math.abs(n);
  if (a >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (a >= 1e3) return (n / 1e3).toFixed(a >= 1e5 ? 0 : 1) + "K";
  return fmtNum(n);
}
const pct = (x, d = 1) => (x * 100).toFixed(d) + "%";

/* ---------- data ---------- */
function filterRows({ ignoreYear = false, year = state.year } = {}) {
  return DATA.rows.filter((r) =>
    (ignoreYear || year === "all" || r[F.year] === +year) &&
    (state.region === "all" || r[F.region] === +state.region) &&
    (state.category === "all" || r[F.category] === +state.category) &&
    (state.ctype === "all" || r[F.customer_type] === +state.ctype));
}
function summarize(rows) {
  let sales = 0, profit = 0, ship = 0;
  const orders = new Map(), customers = new Set();
  for (const r of rows) {
    sales += r[F.sales]; profit += r[F.profit]; customers.add(r[F.customer]);
    if (!orders.has(r[F.order])) { orders.set(r[F.order], r[F.returned]); ship += r[F.ship_days]; }
  }
  let returned = 0; orders.forEach((x) => { returned += x; });
  const n = orders.size;
  return { sales, profit, orders: n, customers: customers.size, aov: n ? sales / n : 0,
    returns: n ? returned / n : 0, ship: n ? ship / n : 0 };
}
function groupSum(rows, field, size) {
  const out = new Array(size).fill(0);
  for (const r of rows) out[r[field]] += r[F.sales];
  return out;
}

/* ---------- svg helpers ---------- */
function el(name, attrs = {}, parent) {
  const n = document.createElementNS(SVGNS, name);
  for (const [k, val] of Object.entries(attrs)) n.setAttribute(k, val);
  if (parent) parent.appendChild(n);
  return n;
}
function svg(host, w, h) {
  host.replaceChildren();
  const s = el("svg", { viewBox: `0 0 ${w} ${h}`, role: "img" });
  host.appendChild(s);
  return s;
}
function text(parent, x, y, str, attrs = {}) { const n = el("text", { x, y, ...attrs }, parent); n.textContent = str; return n; }
function roundedBar(x, y, w, h, r, end) { // rounded only at the data end
  if (w <= 0 || h <= 0) return "";
  r = Math.min(r, w, h / 2);
  if (end === "right") return `M${x},${y}h${w - r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 -${r},${r}h-${w - r}z`;
  if (end === "left") return `M${x + w},${y}h-${w - r}a${r},${r} 0 0 0 -${r},${r}v${h - 2 * r}a${r},${r} 0 0 0 ${r},${r}h${w - r}z`;
  r = Math.min(r, h, w / 2); // "top"
  return `M${x},${y + h}v-${h - r}a${r},${r} 0 0 1 ${r},-${r}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - r}z`;
}

const tip = document.getElementById("tip");
function showTip(evt, html) {
  tip.innerHTML = html; tip.hidden = false;
  const pad = 14, { innerWidth: W, innerHeight: H } = window, b = tip.getBoundingClientRect();
  let x = evt.clientX + pad, y = evt.clientY + pad;
  if (x + b.width > W - 8) x = evt.clientX - b.width - pad;
  if (y + b.height > H - 8) y = evt.clientY - b.height - pad;
  tip.style.left = x + "px"; tip.style.top = y + "px";
}
const hideTip = () => { tip.hidden = true; };
function hoverable(node, html) {
  node.addEventListener("mousemove", (e) => showTip(e, html()));
  node.addEventListener("mouseleave", hideTip);
}

/* Horizontal bars; items: {label, value, color, tipHtml, note} */
function hbars(host, items, { labelW = 120, rowH = 24, max, width = 560, valueFmt = fmtShort } = {}) {
  const rtl = state.lang === "ar";
  const valueW = 60, h = items.length * rowH + 6;
  const s = svg(host, width, h);
  const plotW = width - labelW - valueW;
  max = max || Math.max(...items.map((d) => d.value), 1);
  items.forEach((d, i) => {
    const y = i * rowH + 3, bh = rowH - 8, w = (d.value / max) * plotW;
    const x0 = rtl ? width - labelW : labelW;
    text(s, rtl ? width - labelW + 8 : labelW - 8, y + bh / 2 + 4, d.label, { "text-anchor": rtl ? "start" : "end" });
    el("rect", { x: rtl ? x0 - plotW : x0, y, width: plotW, height: bh, fill: "#f3f1ea", rx: 3 }, s);
    el("path", { class: "bar", d: roundedBar(rtl ? x0 - w : x0, y, w, bh, 4, rtl ? "left" : "right"), fill: d.color || "#1F7A4D" }, s);
    if (d.marker != null) { // target tick
      const mx = rtl ? x0 - (d.marker / max) * plotW : x0 + (d.marker / max) * plotW;
      el("line", { x1: mx, x2: mx, y1: y - 3, y2: y + bh + 3, stroke: "#17231d", "stroke-width": 2 }, s);
    }
    const reach = d.marker != null ? Math.max(w, (d.marker / max) * plotW) : w;
    const vx = rtl ? x0 - reach - 6 : x0 + reach + 6;
    text(s, vx, y + bh / 2 + 4, d.note ?? valueFmt(d.value), { class: "value-label", "text-anchor": rtl ? "end" : "start" });
    const hit = el("rect", { class: "hit", x: 0, y: y - 3, width, height: rowH }, s);
    hoverable(hit, d.tipHtml);
  });
  return s;
}

/* ---------- renderers ---------- */
function renderKpis(rows) {
  const k = summarize(rows);
  let prev = null;
  if (state.year !== "all") {
    const py = +state.year - 1;
    if (DATA.years.includes(py)) prev = summarize(filterRows({ year: String(py) }));
  }
  const cards = [
    ["k_sales", fmtShort(k.sales), "sales", true],
    ["k_profit", fmtShort(k.profit), "profit", true],
    ["k_orders", fmtNum(k.orders), "orders", true],
    ["k_customers", fmtNum(k.customers), "customers", true],
    ["k_aov", fmtNum(k.aov, 0), "aov", true],
    ["k_returns", pct(k.returns), "returns", false],
    ["k_ship", fmtNum(k.ship, 1), "ship", false],
  ];
  const host = document.getElementById("kpis");
  host.replaceChildren(...cards.map(([label, value, key, higherIsGood]) => {
    const div = document.createElement("div");
    div.className = "kpi";
    let delta = "";
    if (state.year !== "all") {
      if (prev && prev[key]) {
        const ch = (k[key] - prev[key]) / prev[key];
        const good = higherIsGood ? ch >= 0 : ch <= 0;
        delta = `<div class="delta ${good ? "up" : "down"}">${ch >= 0 ? "▲" : "▼"} ${pct(Math.abs(ch))} ${t("vs")} ${+state.year - 1}</div>`;
      } else delta = `<div class="delta">${t("no_prev")}</div>`;
    }
    div.innerHTML = `<div class="label">${t(label)}</div><div class="value">${value}</div>${delta}`;
    return div;
  }));
}

function renderTrend() {
  const host = document.getElementById("trend");
  const W = 1200, H = 300, m = { l: 56, r: 70, t: 16, b: 34 };
  const series = [];
  if (state.year === "all") {
    const rows = filterRows();
    const vals = new Array(DATA.years.length * 12).fill(0);
    for (const r of rows) vals[(r[F.year] - DATA.years[0]) * 12 + r[F.month] - 1] += r[F.sales];
    series.push({ name: "", vals, color: "#0E5A3A" });
    document.getElementById("trend-sub").textContent = t("trend_all");
  } else {
    const y = +state.year, p = y - 1;
    const monthly = (yr) => { const a = new Array(12).fill(0); for (const r of filterRows({ year: String(yr) })) a[r[F.month] - 1] += r[F.sales]; return a; };
    if (DATA.years.includes(p)) series.push({ name: String(p), vals: monthly(p), color: "#9aa59e", dash: "5 4" });
    series.push({ name: String(y), vals: monthly(y), color: "#0E5A3A" });
    document.getElementById("trend-sub").textContent = DATA.years.includes(p) ? t("trend_year").replace("{y}", y).replace("{p}", p) : String(y);
  }
  const n = series[0].vals.length;
  const max = Math.max(...series.flatMap((s) => s.vals), 1) * 1.08;
  const s = svg(host, W, H);
  const rtl = state.lang === "ar";
  const X = (i) => { const x = m.l + (i / (n - 1)) * (W - m.l - m.r); return rtl ? W - x : x; };
  const Y = (val) => H - m.b - (val / max) * (H - m.t - m.b);
  for (let g = 0; g <= 4; g++) {
    const val = (max / 1.08) * g / 4, y = Y(val);
    el("line", { class: "grid-line", x1: m.l, x2: W - m.r, y1: y, y2: y }, s);
    text(s, rtl ? W - m.l + 8 : m.l - 8, y + 4, fmtShort(val), { "text-anchor": rtl ? "start" : "end" });
  }
  for (let i = 0; i < n; i++) {
    const mi = i % 12;
    if (n > 12 && mi !== 0 && mi !== 6) continue;
    const lbl = n > 12 ? `${MONTHS[state.lang][mi]} ${DATA.years[0] + Math.floor(i / 12)}` : MONTHS[state.lang][mi];
    text(s, X(i), H - m.b + 18, lbl, { "text-anchor": "middle" });
  }
  for (const se of series) {
    const d = se.vals.map((val, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(val).toFixed(1)}`).join("");
    el("path", { d, fill: "none", stroke: se.color, "stroke-width": 2, "stroke-dasharray": se.dash || "", "stroke-linejoin": "round" }, s);
    if (se.name) {
      const last = n - 1;
      text(s, X(last) + (rtl ? -8 : 8), Y(se.vals[last]) + 4, se.name, { class: "value-label", "text-anchor": rtl ? "end" : "start" });
    }
  }
  const cross = el("line", { x1: 0, x2: 0, y1: m.t, y2: H - m.b, stroke: "#7b877f", "stroke-width": 1, visibility: "hidden" }, s);
  const dots = series.map((se) => el("circle", { r: 4.5, fill: se.color, stroke: "#fff", "stroke-width": 2, visibility: "hidden" }, s));
  const hit = el("rect", { class: "hit", x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b }, s);
  hit.addEventListener("mousemove", (e) => {
    const pt = s.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(s.getScreenCTM().inverse());
    let frac = (p.x - m.l) / (W - m.l - m.r); if (rtl) frac = 1 - frac;
    const i = Math.max(0, Math.min(n - 1, Math.round(frac * (n - 1))));
    cross.setAttribute("x1", X(i)); cross.setAttribute("x2", X(i)); cross.setAttribute("visibility", "visible");
    series.forEach((se, k) => { dots[k].setAttribute("cx", X(i)); dots[k].setAttribute("cy", Y(se.vals[i])); dots[k].setAttribute("visibility", "visible"); });
    const head = n > 12 ? `${MONTHS[state.lang][i % 12]} ${DATA.years[0] + Math.floor(i / 12)}` : MONTHS[state.lang][i];
    showTip(e, `<div>${head}</div>` + series.map((se) => `<div>${se.name || t("sales")}: <b>${fmtNum(se.vals[i])}</b></div>`).join(""));
  });
  hit.addEventListener("mouseleave", () => { hideTip(); cross.setAttribute("visibility", "hidden"); dots.forEach((d) => d.setAttribute("visibility", "hidden")); });
}

function renderSubcats(rows) {
  const d = DATA.dims;
  const agg = d.subcategory.map((name) => ({ name, sales: 0, profit: 0, qty: 0, cat: null }));
  for (const r of rows) { const a = agg[r[F.subcategory]]; a.sales += r[F.sales]; a.profit += r[F.profit]; a.qty += r[F.qty]; a.cat = r[F.category]; }
  const items = agg.filter((a) => a.sales > 0).sort((a, b) => b.sales - a.sales);
  const total = items.reduce((s, a) => s + a.sales, 0) || 1;
  document.getElementById("cat-legend").innerHTML = d.category.map((c, i) => `<span><i style="background:${COLORS.category[i]}"></i>${v(c)}</span>`).join("");
  hbars(document.getElementById("subcat"), items.map((a) => ({
    label: v(a.name), value: a.sales, color: COLORS.category[a.cat],
    tipHtml: () => `<div>${v(a.name)} · ${v(d.category[a.cat])}</div><div>${t("sales")}: <b>${fmtNum(a.sales)}</b></div><div>${t("share")}: <b>${pct(a.sales / total)}</b></div>`,
  })), { labelW: 130 });
  const rowsHtml = items.map((a) => `<tr><td>${v(a.name)}</td><td>${v(d.category[a.cat])}</td><td class="num">${fmtNum(a.sales)}</td><td class="num">${pct(a.sales / total)}</td><td class="num">${fmtNum(a.profit)}</td><td class="num">${fmtNum(a.qty)}</td></tr>`).join("");
  document.getElementById("subcat-table").innerHTML = `<table><thead><tr><th>${t("sub_category")}</th><th>${t("f_category")}</th><th class="num">${t("sales")}</th><th class="num">${t("share")}</th><th class="num">${t("profit")}</th><th class="num">${t("qty")}</th></tr></thead><tbody>${rowsHtml}</tbody></table>`;
}

function renderReps(rows) {
  const nYears = state.year === "all" ? DATA.years.length : 1;
  const sales = groupSum(rows, F.rep, DATA.dims.rep.length);
  const items = DATA.dims.rep.map((name, i) => ({ name, sales: sales[i], target: DATA.rep_targets[i] * nYears }))
    .sort((a, b) => b.sales / b.target - a.sales / a.target);
  const filtered = state.region !== "all" || state.category !== "all" || state.ctype !== "all";
  document.getElementById("reps-sub").textContent = t("reps_sub").replace("{n}", nYears) + (filtered ? t("reps_filtered") : "");
  const max = Math.max(...items.map((d) => Math.max(d.sales, d.target)));
  hbars(document.getElementById("reps"), items.map((d) => {
    const ach = d.sales / d.target;
    return { label: d.name, value: d.sales, marker: d.target, color: ach >= 1 ? "#1F7A4D" : "#8FB9A1", note: pct(ach, 0),
      tipHtml: () => `<div>${d.name}</div><div>${t("sales")}: <b>${fmtNum(d.sales)}</b></div><div>${t("target")}: <b>${fmtNum(d.target)}</b></div><div><b>${pct(ach)}</b> ${t("of_target")}</div>` };
  }), { labelW: 130, rowH: 22, max });
}

function renderRegion(rows) {
  const vals = groupSum(rows, F.region, 4), total = vals.reduce((a, b) => a + b, 0) || 1;
  const W = 560, H = 240, m = { t: 22, b: 30 }, slot = W / 4, bw = 64;
  const s = svg(document.getElementById("region"), W, H);
  const max = Math.max(...vals, 1);
  const order = state.lang === "ar" ? [3, 2, 1, 0] : [0, 1, 2, 3];
  order.forEach((ri, pos) => {
    const h = (vals[ri] / max) * (H - m.t - m.b), x = pos * slot + (slot - bw) / 2, y = H - m.b - h;
    el("path", { class: "bar", d: roundedBar(x, y, bw, h, 4, "top"), fill: "#1F7A4D" }, s);
    text(s, x + bw / 2, y - 6, fmtShort(vals[ri]), { class: "value-label", "text-anchor": "middle" });
    text(s, x + bw / 2, H - m.b + 18, v(DATA.dims.region[ri]), { "text-anchor": "middle" });
    const hit = el("rect", { class: "hit", x: pos * slot, y: m.t, width: slot, height: H - m.t }, s);
    hoverable(hit, () => `<div>${v(DATA.dims.region[ri])}</div><div>${t("sales")}: <b>${fmtNum(vals[ri])}</b></div><div>${t("share")}: <b>${pct(vals[ri] / total)}</b></div>`);
  });
  el("line", { class: "axis-line", x1: 0, x2: W, y1: H - m.b, y2: H - m.b }, s);
}

function renderSplit(hostId, title, field, names) {
  const rows = filterRows();
  const vals = groupSum(rows, field, names.length), total = vals.reduce((a, b) => a + b, 0) || 1;
  const host = document.getElementById(hostId), W = 560, H = 58, rtl = state.lang === "ar";
  const s = svg(host, W, H);
  text(s, rtl ? W : 0, 14, title, { class: "mini-title", "text-anchor": rtl ? "end" : "start" });
  let x = 0;
  const palette = ["#0E5A3A", "#C08A1E"];
  vals.forEach((val, i) => {
    const w = (val / total) * W, gap = i < vals.length - 1 ? 2 : 0;
    const bx = rtl ? W - x - w : x;
    el("rect", { x: bx + (rtl ? gap : 0), y: 22, width: Math.max(0, w - gap), height: 16, fill: palette[i % 2], rx: 3 }, s);
    const lx = rtl ? W - x - 2 : x + 2;
    text(s, lx, 54, `${v(names[i])} · \u2066${pct(val / total)}\u2069`, { class: "value-label", "text-anchor": rtl ? "end" : "start" });
    const hit = el("rect", { class: "hit", x: bx, y: 18, width: w, height: 40 }, s);
    hoverable(hit, () => `<div>${v(names[i])}</div><div>${t("sales")}: <b>${fmtNum(val)}</b> (${pct(val / total)})</div>`);
    x += w;
  });
}

function renderWeekday(rows) {
  const vals = groupSum(rows, F.weekday, 7);
  hbars(document.getElementById("weekday"), WEEK_ORDER.map((d) => ({
    label: DAYS[state.lang][d] + (d === 4 || d === 5 ? ` (${t("weekend")})` : ""), value: vals[d],
    color: d === 4 || d === 5 ? "#C08A1E" : "#1F7A4D",
    tipHtml: () => `<div>${DAYS[state.lang][d]}</div><div>${t("sales")}: <b>${fmtNum(vals[d])}</b></div>`,
  })), { labelW: 130 });
}

function renderCustomers(rows) {
  const per = new Map();
  for (const r of rows) {
    const c = per.get(r[F.customer]) || { sales: 0, orders: new Set() };
    c.sales += r[F.sales]; c.orders.add(r[F.order]); per.set(r[F.customer], c);
  }
  let repeat = 0;
  per.forEach((c) => { if (c.orders.size > 1) repeat += 1; });
  const total = rows.reduce((s, r) => s + r[F.sales], 0) || 1;
  const top = [...per.entries()].sort((a, b) => b[1].sales - a[1].sales).slice(0, 8);
  const top10share = [...per.values()].map((c) => c.sales).sort((a, b) => b - a).slice(0, Math.ceil(per.size * 0.1)).reduce((a, b) => a + b, 0) / total;
  document.getElementById("cust-stats").innerHTML =
    `<div><span>${t("repeat")}</span><b>${per.size ? pct(repeat / per.size) : "–"}</b></div>` +
    `<div><span>${t("top_decile")}</span><b>${pct(top10share)}</b></div>` +
    `<div><span>${t("orders_per_cust")}</span><b>${per.size ? fmtNum([...per.values()].reduce((a, c) => a + c.orders.size, 0) / per.size, 1) : "–"}</b></div>`;
  document.getElementById("top-customers").innerHTML = `<table><thead><tr><th>${t("top_customers")}</th><th class="num">${t("orders")}</th><th class="num">${t("sales")}</th></tr></thead><tbody>` +
    top.map(([id, c]) => `<tr><td>${DATA.dims.customer_name[id]}</td><td class="num">${c.orders.size}</td><td class="num">${fmtNum(c.sales)}</td></tr>`).join("") + "</tbody></table>";
}

function render() {
  const rows = filterRows();
  renderKpis(rows);
  renderTrend();
  renderSubcats(rows);
  renderReps(rows);
  renderRegion(rows);
  renderSplit("ctype", t("ctype_title"), F.customer_type, DATA.dims.customer_type);
  renderSplit("payment", t("pay_title"), F.payment, DATA.dims.payment);
  renderWeekday(rows);
  renderCustomers(rows);
  const showTable = state.showTable;
  document.getElementById("subcat").hidden = showTable;
  document.getElementById("cat-legend").hidden = showTable;
  document.getElementById("subcat-table").hidden = !showTable;
  document.getElementById("toggle-table").textContent = t(showTable ? "hide_table" : "show_table");
}

/* ---------- controls ---------- */
function fillSelect(id, key, options) {
  const sel = document.getElementById(id);
  sel.innerHTML = `<option value="all">${t("all")}</option>` + options.map(([val, label]) => `<option value="${val}">${label}</option>`).join("");
  sel.value = state[key];
  sel.onchange = () => { state[key] = sel.value; syncUrl(); render(); };
}
function applyLanguage() {
  const ar = state.lang === "ar";
  document.documentElement.lang = state.lang;
  document.documentElement.dir = ar ? "rtl" : "ltr";
  document.getElementById("lang").textContent = ar ? "English" : "عربي";
  document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = t(n.dataset.i18n); });
  document.title = ar ? "لوحة أداء المبيعات | أحمد الجابري" : "Sales Performance Dashboard | Ahmed Aljabri";
  if (!DATA) return;
  fillSelect("f-year", "year", DATA.years.map((y) => [y, y]));
  fillSelect("f-region", "region", DATA.dims.region.map((r, i) => [i, v(r)]));
  fillSelect("f-category", "category", DATA.dims.category.map((c, i) => [i, v(c)]));
  fillSelect("f-ctype", "ctype", DATA.dims.customer_type.map((c, i) => [i, v(c)]));
}
function syncUrl() {
  const p = new URLSearchParams();
  for (const k of ["lang", "year", "region", "category", "ctype"]) if (state[k] !== "all" && !(k === "lang" && state[k] === "en")) p.set(k, state[k]);
  history.replaceState(null, "", p.toString() ? "?" + p : location.pathname);
}
function readUrl() {
  const p = new URLSearchParams(location.search);
  for (const k of ["lang", "year", "region", "category", "ctype"]) if (p.has(k)) state[k] = p.get(k);
}

document.getElementById("lang").addEventListener("click", () => {
  state.lang = state.lang === "en" ? "ar" : "en";
  localStorage.setItem("lang", state.lang);
  applyLanguage(); syncUrl(); if (DATA) render();
});
document.getElementById("reset").addEventListener("click", () => {
  Object.assign(state, { year: "all", region: "all", category: "all", ctype: "all" });
  applyLanguage(); syncUrl(); render();
});
document.getElementById("toggle-table").addEventListener("click", () => { state.showTable = !state.showTable; render(); });

readUrl();
applyLanguage();
fetch("data/sales.json")
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((json) => {
    DATA = json;
    json.fields.forEach((f, i) => { F[f] = i; });
    applyLanguage();
    render();
    document.getElementById("status").hidden = true;
    document.getElementById("app").setAttribute("aria-busy", "false");
  })
  .catch(() => {
    const st = document.getElementById("status");
    st.textContent = t("error"); st.classList.add("error");
  });
