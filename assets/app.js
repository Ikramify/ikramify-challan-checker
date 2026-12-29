"use strict";

/* ---------- Pure logic (also exercised by the test suite) ---------- */
const fmt = n => "Rs. " + Math.round(n).toLocaleString("en-PK");
const VIOLATIONS = [
  {id:"speed",    name:"Over-speeding",            detail:"Driving above the speed limit", car:2000, bike:1000, commercial:5000},
  {id:"signal",   name:"Red-light violation",      detail:"Crossing on a red signal",      car:2000, bike:1000, commercial:3000},
  {id:"parking",  name:"Illegal parking",          detail:"Parking in a no-parking zone",  car:1000, bike:500,  commercial:2000},
  {id:"helmet",   name:"No helmet",                detail:"Riding without a helmet",       car:0,    bike:1000, commercial:0},
  {id:"seatbelt", name:"No seat belt",             detail:"Driving without a seat belt",   car:1000, bike:0,    commercial:2000},
  {id:"mobile",   name:"Phone use while driving",  detail:"Handheld phone at the wheel",   car:2000, bike:1000, commercial:5000},
  {id:"wrongway", name:"Wrong-way driving",        detail:"Driving against traffic flow",  car:2000, bike:1000, commercial:5000},
  {id:"overload", name:"Overloading",              detail:"Excess load or passengers",     car:3000, bike:1000, commercial:10000}
];
const PROVINCES = {
  ict: {
    label:"Islamabad (ICT)", short:"Islamabad",
    authority:"Excise & Taxation Department, Islamabad Capital Territory",
    format:"ICT-123 · IDA-1234", example:"ICT-123",
    re:/^(ICT|ID[A-Z]?)-\d{3,4}$/, hint:"Islamabad format looks like ICT-123 or IDA-1234.",
    url:"https://islamabadexcise.gov.pk/", portal:"ICT Excise — Online Services",
    steps:["Open the ICT Excise website and choose Online Services.","Open the Vehicle Services Portal and sign in.","Choose Vehicle Detail Check and enter the registration number exactly as printed."]
  },
  sindh: {
    label:"Sindh", short:"Sindh",
    authority:"Excise, Taxation & Narcotics Control Department, Sindh",
    format:"ABC-123", example:"ABC-123",
    re:/^[A-Z]{3,4}-\d{3,4}$/, hint:"Sindh format looks like ABC-123.",
    url:"https://excise.gos.pk/", portal:"Excise Sindh — Online Vehicle Verification",
    steps:["Open Excise Sindh and choose Online Services.","Choose Online Vehicle Verification.","Select Four Wheelers or Two Wheelers, enter the registration number exactly as on the plate, complete the security check and search."]
  },
  punjab: {
    label:"Punjab", short:"Punjab",
    authority:"Excise, Taxation & Narcotics Control, Punjab (MTMIS) · PSCA E-Challan",
    format:"LEA-1234 · ABC-12-3456", example:"LEA-1234",
    re:/^([A-Z]{3}-\d{4}|[A-Z]{3}-\d{2}-\d{4}|[A-Z]{2,3}-\d{3,4})$/, hint:"Punjab format looks like LEA-1234 or ABC-12-3456.",
    url:"https://echallan.psca.gop.pk/", portal:"PSCA E-Challan Portal",
    steps:["For traffic fines, open the PSCA E-Challan Portal.","Enter the registration number and your CNIC to view unpaid fines.","For the registration record and tax status, use Punjab Excise MTMIS through the provincial excise office or portal."]
  },
  kpk: {
    label:"Khyber Pakhtunkhwa", short:"KPK",
    authority:"Excise, Taxation & Narcotics Control, Khyber Pakhtunkhwa · KP Traffic Police",
    format:"AB-1234 · ABC-123", example:"AB-1234",
    re:/^[A-Z]{2,3}-\d{3,4}$/, hint:"Khyber Pakhtunkhwa format looks like AB-1234 or ABC-123.",
    url:"https://kptrafficpolice.gov.pk/", portal:"KP Traffic Police",
    steps:["Open the KP Traffic Police website for fine information.","For the registration record, contact the provincial Excise office for your district.","Carry the registration book or card and CNIC for an office verification."]
  },
  balochistan: {
    label:"Balochistan", short:"Balochistan",
    authority:"Excise, Taxation & Anti-Narcotics Department, Balochistan",
    format:"ABC-123 · AB-1234", example:"ABC-123",
    re:/^[A-Z]{2,3}-\d{3,4}$/, hint:"Balochistan format looks like ABC-123 or AB-1234.",
    url:"https://excise.balochistan.gov.pk/", portal:"Balochistan Excise — Online Vehicle Verification",
    steps:["Open the Balochistan Excise website.","Choose Online Vehicle Verification from the services links on the homepage.","Select the district where the vehicle is registered, enter the registration number and search."]
  }
};
const PLATE_RULES = PROVINCES;
function normalizePlate(v){
  let p = (v || "").toUpperCase().replace(/\s+/g, "");
  p = p.replace(/^([A-Z]+)-?(\d{2})-(\d{4})$/, "$1-$2-$3");
  if(!p.includes("-")) p = p.replace(/([A-Z]+)(\d)/, "$1-$2");
  return p;
}
function validatePlate(plate, region){
  const p = normalizePlate(plate), rule = PROVINCES[region];
  if(!p) return {ok:false, plate:p, msg:"Please enter the registration number."};
  if(!rule || !rule.re.test(p)) return {ok:false, plate:p, msg:"That format does not match. " + (rule ? rule.hint : "")};
  return {ok:true, plate:p, msg:"Format looks correct — " + rule.label};
}
/* Detect the likely province from the plate format. Some formats overlap
   between provinces, so the result carries a confidence note and the user
   can always override it with the province selector. */
function detectProvince(plate, selected){
  const p = normalizePlate(plate);
  if(selected && selected !== "auto"){
    const v = validatePlate(p, selected);
    return {plate:p, province:selected, ok:v.ok, confidence:"Selected by you", msg:v.msg};
  }
  if(!p) return {plate:p, province:null, ok:false, confidence:"", msg:"Please enter the registration number."};
  if(PROVINCES.ict.re.test(p))
    return {plate:p, province:"ict", ok:true, confidence:"High — ICT series", msg:"Format looks correct — Islamabad (ICT)"};
  if(/^[A-Z]{3}-\d{2}-\d{4}$/.test(p) || /^[A-Z]{3}-\d{4}$/.test(p))
    return {plate:p, province:"punjab", ok:true, confidence:"High — four-digit Punjab series", msg:"Format looks correct — Punjab"};
  if(/^[A-Z]{3}-\d{3}$/.test(p))
    return {plate:p, province:"sindh", ok:true, confidence:"Likely — Sindh, Balochistan and KPK use similar series; confirm with the selector if needed", msg:"Format looks correct — Sindh"};
  if(/^[A-Z]{2}-\d{3,4}$/.test(p))
    return {plate:p, province:"kpk", ok:true, confidence:"Likely — KPK and Balochistan use similar series; confirm with the selector if needed", msg:"Format looks correct — Khyber Pakhtunkhwa"};
  if(/^[A-Z]{4}-\d{3}$/.test(p))
    return {plate:p, province:"sindh", ok:true, confidence:"Likely — newer Sindh series", msg:"Format looks correct — Sindh"};
  return {plate:p, province:null, ok:false, confidence:"", msg:"That format was not recognised. Check the number and choose the province above."};
}
function fineTotal(ids, vtype){
  let total = 0; const items = [];
  ids.forEach(id => { const v = VIOLATIONS.find(x => x.id === id); if(!v) return;
    const amount = v[vtype] || 0; items.push({name:v.name, amount}); total += amount; });
  return {total, items};
}
function vehicleTax(cc, year, region, years, nowYear){
  cc = +cc; year = +year; years = +years || 1; nowYear = nowYear || new Date().getFullYear();
  if(!cc || cc < 50 || cc > 10000) return {ok:false, msg:"Please enter a valid engine size (50–10,000 cc)."};
  if(!year || year < 1980 || year > nowYear + 1) return {ok:false, msg:"Please enter a valid model year."};
  let base;
  if(cc <= 800) base = 1800; else if(cc <= 1000) base = 2500; else if(cc <= 1300) base = 4500;
  else if(cc <= 1600) base = 7000; else if(cc <= 2000) base = 12000; else if(cc <= 3000) base = 25000;
  else base = 45000;
  const mult = {punjab:1, sindh:0.9, kpk:0.85, ict:1.1, balochistan:0.8}[region] || 1;
  const age = Math.max(0, nowYear - year);
  const discount = age >= 10 ? 0.5 : age >= 5 ? 0.25 : 0;
  const annual = Math.round(base * mult * (1 - discount));
  return {ok:true, cc, year, age, base, annual, discount, total: annual * years, years};
}
function reminderCalc(expiryStr, today){
  if(!expiryStr) return {ok:false, msg:"Please choose an expiry date."};
  const exp = new Date(expiryStr + "T00:00:00");
  const now = today ? new Date(today) : new Date(); now.setHours(0,0,0,0);
  const days = Math.round((exp - now) / 86400000);
  const rem = new Date(exp); rem.setDate(rem.getDate() - 7);
  return {ok:true, days, expired: days < 0, reminderDate: rem.toISOString().slice(0,10), expiry: expiryStr};
}
const FAQS = [
  ["Is this an official vehicle or fine check?", "No. This tool reads the plate format, estimates amounts and points you to the official record for your province. The actual registration record and fine must be checked on the official portal listed in the province directory."],
  ["Why does the search not show the owner name?", "Vehicle records are held by each provincial excise department and are not open to this website. Use the official verification link in your search result to see the registered record."],
  ["The detected province is wrong. What should I do?", "Some plate series look similar across provinces. Choose your province with the selector above the search box and search again — your selection always overrides detection."],
  ["Why can the real fine differ from the estimate?", "Fines vary by province, vehicle class and how late the payment is. Treat every figure here as an estimate and confirm before paying."],
  ["Where is the annual vehicle tax paid?", "At the excise office, through a bank, or on your province's online excise portal. Check your provincial excise department for the current process."],
  ["Where is my history stored?", "Only in your own browser (localStorage). No record leaves your device, and clearing the history removes it completely."]
];


/* ---------- Interface (multi-page, page-aware) ---------- */
if (typeof document !== "undefined") {
const $ = id => document.getElementById(id);
const HISTORY_KEY = "vehicle_fine_history_v2";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const TYPE_LABEL = {car:"Car", bike:"Motorcycle", commercial:"Commercial vehicle"};
let selected = new Set(), searchProvince = "auto";
let lastFine = +(localStorage.getItem("vehicle_fine_last_fine") || 0);
let lastTax = +(localStorage.getItem("vehicle_fine_last_tax") || 0);
const params = new URLSearchParams(location.search);

function toast(message){
  const t = $("toast"); if(!t) return;
  t.textContent = message; t.classList.add("show");
  clearTimeout(t._timer); t._timer = setTimeout(() => t.classList.remove("show"), 2600);
}
function countUp(el, target){
  if(!el) return;
  if(reducedMotion || target <= 0){ el.textContent = fmt(target); return; }
  const start = performance.now(), duration = 500;
  (function frame(now){
    const p = Math.min(1, (now - start) / duration), eased = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(target * eased);
    if(p < 1) requestAnimationFrame(frame);
  })(start);
}
function showResult(boxId, emptyId, html){
  const box = $(boxId); if(!box) return null;
  box.innerHTML = html;
  box.classList.remove("show"); void box.offsetWidth; box.classList.add("show");
  if(emptyId && $(emptyId)) $(emptyId).style.display = "none";
  return box;
}
function syncPlate(plateValue, provinceKey){
  if(!$("platePreview")) return;
  const p = normalizePlate(plateValue);
  $("platePreview").textContent = p || "ABC-123";
  $("plateRegion").textContent = provinceKey && PROVINCES[provinceKey] ? PROVINCES[provinceKey].label : "Pakistan";
}

/* History (shared across pages via localStorage) */
function readHistory(){ try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); } catch(e){ return []; } }
function saveRecord(type, detail, amount){
  const arr = readHistory();
  arr.unshift({date:new Date().toLocaleDateString("en-GB"), type, detail, amount});
  localStorage.setItem(HISTORY_KEY, JSON.stringify(arr.slice(0, 50)));
  renderHistory(); toast("Record saved — see it on the History page.");
}
function renderHistory(){
  if(!$("histBody")) return;
  const arr = readHistory();
  $("histBody").innerHTML = arr.map((r,i) =>
    "<tr><td>" + r.date + "</td><td><b>" + r.type + "</b></td><td>" + r.detail + "</td>" +
    "<td class='amount'>" + fmt(r.amount) + "</td>" +
    "<td><button class='del-btn' data-del='" + i + "' aria-label='Remove record'>✕</button></td></tr>").join("");
  if($("histEmpty")) $("histEmpty").style.display = arr.length ? "none" : "block";
  document.querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
    const a = readHistory(); a.splice(+b.dataset.del, 1);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(a)); renderHistory(); toast("Record removed.");
  });
}
function reportText(){
  const arr = readHistory();
  if(!arr.length) return "Vehicle Fine Checker by IkramiFy — no records saved yet.";
  return "Vehicle Fine Checker by IkramiFy — Report\n" +
    arr.map(r => r.date + " | " + r.type + " | " + r.detail + " | " + fmt(r.amount)).join("\n") +
    "\nTotal: " + fmt(arr.reduce((s,r) => s + r.amount, 0)) +
    "\nNote: Estimates only. Please verify on the official portal before paying.";
}

/* Vehicle search page */
if($("provTabs")){
  const provTabs = $("provTabs");
  [["auto","Auto-detect"]].concat(Object.keys(PROVINCES).map(k => [k, PROVINCES[k].short])).forEach(([key, label]) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "prov-tab" + (key === "auto" ? " sel" : ""); b.textContent = label; b.dataset.prov = key;
    b.setAttribute("aria-pressed", String(key === "auto"));
    b.onclick = () => {
      searchProvince = key;
      provTabs.querySelectorAll(".prov-tab").forEach(t => {
        const on = t.dataset.prov === key;
        t.classList.toggle("sel", on); t.setAttribute("aria-pressed", String(on));
      });
      if($("searchPlate").value.trim()) runSearch(false);
    };
    provTabs.appendChild(b);
  });
  if(params.get("province") && PROVINCES[params.get("province")]){
    const btn = provTabs.querySelector("[data-prov='" + params.get("province") + "']");
    if(btn) btn.click();
  }
}
if($("provDirectory")){
  $("provDirectory").innerHTML = Object.keys(PROVINCES).map(k => {
    const p = PROVINCES[k];
    return "<tr><td><b>" + p.label + "</b></td><td class='fmt'>" + p.format + "</td><td>" + p.authority + "</td>" +
      "<td><ol>" + p.steps.map(s => "<li>" + s + "</li>").join("") + "</ol></td>" +
      "<td><a href='" + p.url + "' target='_blank' rel='noopener'>" + p.portal + " →</a></td></tr>";
  }).join("");
}
function runSearch(announce){
  const r = detectProvince($("searchPlate").value, searchProvince);
  $("searchErr").textContent = r.ok ? "" : r.msg;
  if(!r.plate){ if(announce) toast("Please enter the registration number."); return; }
  const prov = r.province ? PROVINCES[r.province] : null;
  syncPlate(r.plate, r.province);
  $("vehicleEmpty").style.display = "none";
  if(!prov){
    $("vehicleResult").innerHTML =
      "<span class='badge bad'>Format not recognised</span>" +
      "<table class='detail-table'><tr><th>Registration number</th><td>" + r.plate + "</td></tr>" +
      "<tr><th>Format status</th><td>Not matched</td></tr></table>" +
      "<p class='note'>" + r.msg + "</p>";
    return;
  }
  const type = $("searchType").value;
  const q = "?plate=" + encodeURIComponent(r.plate) + "&province=" + r.province + "&type=" + type;
  $("vehicleResult").innerHTML =
    "<span class='badge " + (r.ok ? "ok" : "bad") + "'>" + (r.ok ? "Format valid" : "Check the format") + "</span>" +
    "<table class='detail-table'>" +
    "<tr><th>Registration number</th><td>" + r.plate + "</td></tr>" +
    "<tr><th>Province</th><td>" + prov.label + "</td></tr>" +
    "<tr><th>Detection</th><td>" + r.confidence + "</td></tr>" +
    "<tr><th>Plate format</th><td>" + prov.format + "</td></tr>" +
    "<tr><th>Vehicle type</th><td>" + TYPE_LABEL[type] + "</td></tr>" +
    "<tr><th>Registering authority</th><td>" + prov.authority + "</td></tr>" +
    "<tr><th>Official verification</th><td><a href='" + prov.url + "' target='_blank' rel='noopener'>" + prov.portal + " →</a></td></tr>" +
    "</table>" +
    "<h3 style='margin-top:18px;font-size:15px'>Verify the official record</h3>" +
    "<ol class='steps'>" + prov.steps.map(s => "<li>" + s + "</li>").join("") + "</ol>" +
    "<div class='hist-actions'>" +
    "<a class='small-btn' href='fine.html" + q + "'>Estimate a Fine</a>" +
    "<a class='small-btn' href='tax.html" + q + "'>Calculate Vehicle Tax</a>" +
    "<a class='small-btn' href='reminders.html'>Set Expiry Reminder</a>" +
    "<button class='small-btn' id='saveSearch' type='button'>Save Record</button></div>";
  $("saveSearch").onclick = () => saveRecord(r.plate, prov.label + " · " + TYPE_LABEL[type] + " · vehicle search", 0);
  if(announce) toast("Vehicle details ready — " + prov.label + ".");
}
if($("searchBtn")){
  $("searchBtn").onclick = () => runSearch(true);
  $("searchPlate").addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); runSearch(true); } });
  $("searchPlate").addEventListener("input", () => syncPlate($("searchPlate").value, searchProvince === "auto" ? null : searchProvince));
  $("searchClear").onclick = () => {
    $("searchPlate").value = ""; $("searchErr").textContent = "";
    $("vehicleResult").innerHTML = ""; $("vehicleEmpty").style.display = "block";
    syncPlate("", null); toast("Search cleared.");
  };
  if(params.get("plate")){ $("searchPlate").value = params.get("plate"); runSearch(false); }
}

/* Fine check page */
if($("violations")){
  const violBox = $("violations");
  VIOLATIONS.forEach(v => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "viol"; b.dataset.id = v.id;
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = "<span class='check' aria-hidden='true'>✓</span><b>" + v.name + "</b><span>" + v.detail + " · Car " + fmt(v.car) + "</span>";
    b.onclick = () => {
      const on = !selected.has(v.id);
      on ? selected.add(v.id) : selected.delete(v.id);
      b.classList.toggle("sel", on); b.setAttribute("aria-pressed", String(on));
    };
    violBox.appendChild(b);
  });
  if(params.get("plate")) $("plate").value = params.get("plate");
  if(params.get("province") && PROVINCES[params.get("province")]) $("region").value = params.get("province");
  if(params.get("type") && TYPE_LABEL[params.get("type")]) $("vtype").value = params.get("type");
  $("plate").addEventListener("input", () => syncPlate($("plate").value, $("region").value));
  $("region").addEventListener("change", () => syncPlate($("plate").value, $("region").value));
  syncPlate($("plate").value, $("region").value);
  $("calcBtn").onclick = () => {
    const v = validatePlate($("plate").value, $("region").value);
    $("plateErr").textContent = v.ok ? "" : v.msg;
    if(!selected.size){ toast("Please select at least one fine type."); return; }
    const r = fineTotal([...selected], $("vtype").value);
    lastFine = r.total; localStorage.setItem("vehicle_fine_last_fine", String(lastFine));
    const box = showResult("fineResult", "fineEmpty",
      "<span class='badge " + (v.ok ? "ok" : "bad") + "'>" + (v.ok ? "✓ " : "⚠ ") + v.msg + "</span>" +
      "<div class='big' id='fineBig'>" + fmt(0) + "</div>" +
      "<p class='note'>Estimated fine total" + (v.plate ? " for " + v.plate : "") + ".</p>" +
      r.items.map(i => "<div class='line'><span>" + i.name + "</span><b>" + (i.amount ? fmt(i.amount) : "Not applicable to this vehicle") + "</b></div>").join("") +
      "<div class='line total'><span>Total payable (fine + vehicle tax)</span><b>" + fmt(r.total + lastTax) + "</b></div>" +
      "<div class='hist-actions'><button class='small-btn' id='saveFine' type='button'>Save Record</button>" +
      "<a class='small-btn' href='tax.html?province=" + $("region").value + "'>Calculate Vehicle Tax</a>" +
      "<a class='small-btn' href='history.html'>View History</a></div>");
    countUp(box.querySelector("#fineBig"), r.total);
    box.querySelector("#saveFine").onclick = () =>
      saveRecord(v.plate || "Traffic Fine", r.items.map(i => i.name).join(", "), r.total);
  };
  $("clearBtn").onclick = () => {
    selected.clear();
    document.querySelectorAll(".viol").forEach(b => { b.classList.remove("sel"); b.setAttribute("aria-pressed","false"); });
    $("plate").value = ""; $("plateErr").textContent = "";
    $("fineResult").className = "result"; $("fineEmpty").style.display = "block";
    lastFine = 0; localStorage.removeItem("vehicle_fine_last_fine");
    syncPlate("", null); toast("Cleared. Ready for a new check.");
  };
}

/* Vehicle tax page */
if($("tokenBtn")){
  if(params.get("province") && PROVINCES[params.get("province")]) $("taxRegion").value = params.get("province");
  $("tokenBtn").onclick = () => {
    const r = vehicleTax($("cc").value, $("modelYear").value, $("taxRegion").value, $("taxYears").value);
    if(!r.ok){ showResult("tokenResult", "tokenEmpty", "<span class='badge bad'>⚠ " + r.msg + "</span>"); return; }
    lastTax = r.total; localStorage.setItem("vehicle_fine_last_tax", String(lastTax));
    const box = showResult("tokenResult", "tokenEmpty",
      "<span class='badge ok'>✓ Estimate ready</span>" +
      "<div class='big' id='taxBig'>" + fmt(0) + "</div>" +
      "<p class='note'>Estimated vehicle tax for " + r.years + (r.years === 1 ? " year" : " years") + ".</p>" +
      "<div class='line'><span>Engine / model</span><b>" + r.cc + " cc · " + r.year + " (" + r.age + " years old)</b></div>" +
      "<div class='line'><span>Annual vehicle tax</span><b>" + fmt(r.annual) + "</b></div>" +
      "<div class='line'><span>Older-vehicle discount</span><b>" + (r.discount ? Math.round(r.discount * 100) + "% applied" : "None") + "</b></div>" +
      "<div class='line'><span>Period</span><b>" + r.years + (r.years === 1 ? " year" : " years") + "</b></div>" +
      "<div class='line total'><span>Total payable (tax + fine)</span><b>" + fmt(r.total + lastFine) + "</b></div>" +
      "<div class='hist-actions'><button class='small-btn' id='saveTax' type='button'>Save Record</button>" +
      "<a class='small-btn' href='fine.html'>Estimate a Fine</a>" +
      "<a class='small-btn' href='history.html'>View History</a></div>");
    countUp(box.querySelector("#taxBig"), r.total);
    box.querySelector("#saveTax").onclick = () =>
      saveRecord("Vehicle Tax", r.cc + " cc · " + r.year + " · " + r.years + (r.years === 1 ? " year" : " years"), r.total);
  };
}

/* Reminders page */
if($("remBtn")){
  $("remBtn").onclick = () => {
    const r = reminderCalc($("expiry").value);
    if(!r.ok){ showResult("remResult", "remEmpty", "<span class='badge bad'>⚠ " + r.msg + "</span>"); return; }
    const type = $("remType").value, days = Math.abs(r.days);
    const box = showResult("remResult", "remEmpty",
      "<span class='badge " + (r.expired ? "bad" : "ok") + "'>" + (r.expired ? "⚠ Already expired" : "✓ Still valid") + "</span>" +
      "<div class='big'>" + days + " <small>" + (days === 1 ? "day" : "days") + (r.expired ? " overdue" : " remaining") + "</small></div>" +
      "<p class='note'>" + type + " expires on " + r.expiry + (r.expired ? " — it ended " + days + (days === 1 ? " day" : " days") + " ago." : " — you have " + days + (days === 1 ? " day" : " days") + " left.") + "</p>" +
      "<div class='line'><span>Set your reminder for</span><b>" + r.reminderDate + "</b></div>" +
      "<div class='hist-actions'><button class='small-btn' id='saveRem' type='button'>Save Record</button>" +
      "<a class='small-btn' href='history.html'>View History</a></div>");
    box.querySelector("#saveRem").onclick = () =>
      saveRecord(type, "Expires " + r.expiry + " · Reminder " + r.reminderDate, 0);
  };
}

/* History page actions */
if($("copyReport")){
  renderHistory();
  $("copyReport").onclick = async () => {
    try { await navigator.clipboard.writeText(reportText()); toast("Report copied to clipboard."); }
    catch(e){ toast("Copy was blocked by the browser — use Download instead."); }
  };
  $("dlReport").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([reportText()], {type:"text/plain"}));
    a.download = "vehicle-fine-report.txt"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast("Report downloaded.");
  };
  $("clearHist").onclick = () => {
    localStorage.removeItem(HISTORY_KEY); renderHistory(); toast("History cleared.");
  };
}

/* FAQ page */
if($("faqList")){
  $("faqList").innerHTML = FAQS.map(f =>
    "<div class='faq reveal'><button type='button' aria-expanded='false'>" + f[0] + "<span class='plus' aria-hidden='true'>+</span></button><div class='ans'><div>" + f[1] + "</div></div></div>").join("");
  document.querySelectorAll(".faq button").forEach(b => b.onclick = () => {
    const item = b.parentElement, open = item.classList.toggle("open");
    b.setAttribute("aria-expanded", String(open));
  });
}

/* Header navigation */
const nav = $("nav"), burger = $("burger");
if(nav && burger){
  burger.onclick = () => {
    const open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  };
  document.addEventListener("keydown", e => { if(e.key === "Escape" && nav.classList.contains("open")){ nav.classList.remove("open"); burger.setAttribute("aria-expanded","false"); burger.focus(); } });
  document.addEventListener("click", e => { if(nav.classList.contains("open") && !nav.contains(e.target) && e.target !== burger){ nav.classList.remove("open"); burger.setAttribute("aria-expanded","false"); } });
}
const page = document.body.dataset.page;
document.querySelectorAll("[data-nav]").forEach(a =>
  a.classList.toggle("active", a.dataset.nav === page));

/* Scroll reveal */
if(!("IntersectionObserver" in window)){
  document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
} else {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); }
  }), {threshold:.08});
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));
}

/* Hero canvas — soft sky nodes and orbs */
(function heroCanvas(){
  const canvas = $("heroCanvas"); if(!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, nodes = [], raf = null, running = true;
  function resize(){
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(42, Math.max(18, Math.round(w / 34)));
    nodes = Array.from({length: count}, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28,
      r: 1.4 + Math.random() * 2.2, phase: Math.random() * Math.PI * 2
    }));
  }
  function draw(t){
    ctx.clearRect(0, 0, w, h);
    const orbs = [[w*.82,h*.18,150,"rgba(56,189,248,.16)"],[w*.12,h*.88,120,"rgba(2,132,199,.10)"],[w*.55,h*.05,90,"rgba(125,211,252,.14)"]];
    orbs.forEach(([x,y,r,c],i) => {
      const breathe = reducedMotion ? 0 : Math.sin(t/2400 + i) * 8;
      ctx.beginPath(); ctx.arc(x, y, r + breathe, 0, Math.PI*2); ctx.fillStyle = c; ctx.fill();
    });
    nodes.forEach(n => {
      if(!reducedMotion){
        n.x += n.vx; n.y += n.vy;
        if(n.x < 0 || n.x > w) n.vx *= -1;
        if(n.y < 0 || n.y > h) n.vy *= -1;
      }
    });
    for(let i = 0; i < nodes.length; i++) for(let j = i + 1; j < nodes.length; j++){
      const a = nodes[i], b = nodes[j], d = Math.hypot(a.x-b.x, a.y-b.y);
      if(d < 130){
        ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
        ctx.strokeStyle = "rgba(3,105,161," + (0.16 * (1 - d/130)).toFixed(3) + ")";
        ctx.lineWidth = 1; ctx.stroke();
      }
    }
    nodes.forEach(n => {
      const pulse = reducedMotion ? 0 : Math.sin(t/900 + n.phase) * .8;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r + pulse, 0, Math.PI*2);
      ctx.fillStyle = "rgba(3,105,161,.45)"; ctx.fill();
    });
  }
  function loop(t){ if(!running) return; draw(t); raf = requestAnimationFrame(loop); }
  resize(); draw(0);
  if(!reducedMotion) raf = requestAnimationFrame(loop);
  window.addEventListener("resize", () => { resize(); if(reducedMotion) draw(0); });
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden && !reducedMotion;
    if(running) raf = requestAnimationFrame(loop); else if(raf) cancelAnimationFrame(raf);
  });
  if("IntersectionObserver" in window && !reducedMotion){
    new IntersectionObserver(entries => {
      const visible = entries[0].isIntersecting;
      if(visible && !running && !document.hidden){ running = true; raf = requestAnimationFrame(loop); }
      if(!visible){ running = false; if(raf) cancelAnimationFrame(raf); }
    }).observe(canvas);
  }
})();

/* Scroll helpers */
(function(){
  const bar = $("scrollBar"), topBtn = $("backTop"), downBtn = $("scrollDown");
  function onScroll(){
    const el = document.documentElement, max = el.scrollHeight - el.clientHeight;
    const pct = max > 0 ? (el.scrollTop / max) * 100 : 0;
    if(bar) bar.style.height = pct + "%";
    if(topBtn) topBtn.classList.toggle("show", el.scrollTop > 500);
    if(downBtn) downBtn.style.display = (max - el.scrollTop < 240) ? "none" : "block";
  }
  window.addEventListener("scroll", onScroll, {passive:true}); onScroll();
  if(topBtn) topBtn.onclick = () => window.scrollTo({top:0, behavior: reducedMotion ? "auto" : "smooth"});
  if(downBtn) downBtn.onclick = () => window.scrollBy({top: window.innerHeight * 0.85, behavior: reducedMotion ? "auto" : "smooth"});
})();
}
if (typeof module !== "undefined") module.exports = {fmt, VIOLATIONS, PROVINCES, PLATE_RULES, normalizePlate, validatePlate, detectProvince, fineTotal, vehicleTax, reminderCalc, FAQS};
