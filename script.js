/* Business template script: menu, sticky header, filters, lightbox, FAQ, forms and the calculator on this site. */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function inr(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }

  $$(".yr").forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* Menu and header */
  var mb = $(".menu"), hdr = $(".hdr");
  if (mb) mb.addEventListener("click", function () { var o = document.body.classList.toggle("navopen"); mb.setAttribute("aria-expanded", o); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("navopen")) { document.body.classList.remove("navopen"); mb.setAttribute("aria-expanded", "false"); mb.focus(); } });
  function onScroll() { if (hdr) hdr.classList.toggle("scrolled", window.scrollY > 20); var t = $(".totop"); if (t) t.classList.toggle("on", window.scrollY > 700); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Reveal on scroll */
  if (!RM && "IntersectionObserver" in window) {
    document.documentElement.classList.add("rv-on");
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$(".rv").forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); else io.observe(el); });
  }

  /* Filters: any [data-filter-group] with buttons [data-f] filters items [data-cat] in its target */
  $$("[data-filter-group]").forEach(function (g) {
    var target = $(g.getAttribute("data-filter-group")), btns = $$("[data-f]", g), q = $("[data-search]", g.parentNode);
    function apply() {
      var f = (btns.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; })[0] || btns[0]).getAttribute("data-f"), term = q ? q.value.trim().toLowerCase() : "", n = 0;
      $$("[data-cat]", target).forEach(function (it) { var ok = (f === "all" || it.getAttribute("data-cat") === f) && (!term || it.textContent.toLowerCase().indexOf(term) > -1); it.hidden = !ok; if (ok) n++; });
      var c = $(".fcount", g.parentNode); if (c) c.textContent = n + " shown";
      var e = $(".fempty", g.parentNode) || $(".fempty", g.parentNode.parentNode); if (e) e.hidden = n > 0;
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); apply(); }); });
    if (q) q.addEventListener("input", apply);
    apply();
  });

  /* Lightbox */
  var lb = $(".lb"), lastF;
  $$("[data-lb]").forEach(function (b) {
    b.addEventListener("click", function () { if (!lb) return; lastF = b; $(".lbin", lb).innerHTML = b.innerHTML + "<p>" + b.getAttribute("data-lb") + "</p>"; lb.hidden = false; $(".lbx", lb).focus(); });
  });
  if (lb) { var close = function () { lb.hidden = true; if (lastF) lastF.focus(); }; $(".lbx", lb).addEventListener("click", close); lb.addEventListener("click", function (e) { if (e.target === lb) close(); }); document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !lb.hidden) close(); }); }

  /* Tabs */
  $$("[role=tablist]").forEach(function (tl) {
    var tabs = $$("[role=tab]", tl);
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !on; }); });
      t.addEventListener("keydown", function (e) { var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (k) { var n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); n.click(); } });
    });
  });

  /* Pricing toggle */
  var pt = $(".ptoggle input");
  if (pt) pt.addEventListener("change", function () { $$("[data-m]").forEach(function (e) { e.textContent = pt.checked ? e.getAttribute("data-y") : e.getAttribute("data-m"); }); $$("[data-per]").forEach(function (e) { e.textContent = pt.checked ? "/ year" : "/ month"; }); });

  /* Smart bike mileage and loan calculator */
  var bikeSection = $(".bike-calculator-section");
  if (bikeSection) {
    var bikes = [
      { name: "Hero Splendor Plus", price: 50000, mileage: 35, category: "Commuter", indicative: true, image: null },
      { name: "Hero HF Deluxe", price: 47000, mileage: 45, category: "Commuter", indicative: true, image: null },
      { name: "Bajaj Platina 100", price: 52000, mileage: 42, category: "Commuter", indicative: true, image: null },
      { name: "Honda Shine 100", price: 57000, mileage: 40, category: "Commuter", indicative: true, image: null },
      { name: "TVS Sport", price: 48000, mileage: 43, category: "Commuter", indicative: true, image: null },
      { name: "Honda SP 125", price: 75000, mileage: 38, category: "125cc commuter", indicative: true, image: null },
      { name: "TVS Raider 125", price: 78000, mileage: 36, category: "125cc street", indicative: true, image: null },
      { name: "Custom Bike", price: 50000, mileage: 35, category: "Custom", indicative: true, image: null }
    ];
    var bikeSelect = $("#bike-select"), bikePrice = $("#bike-price"), bikeMileage = $("#bike-mileage");
    bikes.forEach(function (bike) {
      var option = document.createElement("option");
      option.value = bike.name; option.textContent = bike.name; bikeSelect.appendChild(option);
    });

    var num = function (el) { var value = parseFloat(el.value); return isFinite(value) ? value : 0; };
    var clamp = function (value, min, max) { return Math.min(max, Math.max(min, isFinite(value) ? value : min)); };

    function selectedBike() { return bikes.filter(function (bike) { return bike.name === bikeSelect.value; })[0] || bikes[0]; }
    function loadBike() {
      var bike = selectedBike(), custom = bike.name === "Custom Bike";
      bikePrice.value = clamp(bike.price, 20000, 100000);
      bikeMileage.value = bike.mileage;
      bikeMileage.readOnly = !custom;
      $("#bike-name").textContent = bike.name;
      $("#bike-category").textContent = bike.category;
      $("#bike-summary").textContent = bike.indicative ? "Indicative sample value — verify current price and mileage before purchase." : "Current data";
      $("#mileage-help").textContent = custom ? "Enter a mileage estimate for your custom bike." : "Indicative sample mileage. Verify with the manufacturer or real-world tests.";
      calculate();
    }

    function calculate() {
      var price = clamp(num(bikePrice), 20000, 100000);
      var mileage = clamp(num(bikeMileage), 1, 1000);
      var loanPercent = clamp(num($("#loan-percent")), 10, 100);
      var annualRate = clamp(num($("#interest-rate")), 1, 25);
      var years = clamp(num($("#loan-tenure")), 1, 7);
      var loan = price * loanPercent / 100;
      var down = price - loan;
      var months = years * 12, monthlyRate = annualRate / 1200;
      var emi = monthlyRate === 0 ? loan / months : loan * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
      var repayment = emi * months, interest = Math.max(0, repayment - loan), totalCost = down + repayment;
      if (!isFinite(emi) || loan <= 0) { emi = repayment = interest = totalCost = 0; }

      $("#bike-price-output").textContent = inr(price);
      $("#bike-mileage-output").textContent = mileage + " km/L";
      $("#loan-percent-output").textContent = loanPercent + "%";
      $("#interest-rate-output").textContent = annualRate + "%";
      $("#loan-tenure-output").textContent = years + (years === 1 ? " year" : " years");
      $("#monthly-emi").textContent = inr(emi);
      $("#summary-bike-price").textContent = inr(price);
      $("#summary-loan").textContent = inr(loan);
      $("#summary-down").textContent = inr(down);
      $("#summary-interest").textContent = inr(interest);
      $("#summary-repayment").textContent = inr(repayment);
      $("#summary-total-cost").textContent = inr(totalCost);

      var distance = Math.max(0, num($("#daily-distance")));
      var petrolPrice = Math.max(0, num($("#petrol-price")));
      var dailyConsumption = mileage > 0 ? distance / mileage : 0;
      var dailyExpense = dailyConsumption * petrolPrice;
      $("#daily-consumption").textContent = (isFinite(dailyConsumption) ? dailyConsumption : 0).toFixed(2) + " L";
      $("#daily-expense").textContent = inr(dailyExpense);
      $("#monthly-expense").textContent = inr(dailyExpense * 30);
      $("#yearly-expense").textContent = inr(dailyExpense * 365);
    }

    bikeSelect.addEventListener("change", loadBike);
    bikePrice.addEventListener("input", calculate);
    bikePrice.addEventListener("change", function () { bikePrice.value = clamp(num(bikePrice), 20000, 100000); calculate(); });
    bikeMileage.addEventListener("input", calculate);
    bikeMileage.addEventListener("change", function () { bikeMileage.value = clamp(num(bikeMileage), 1, 1000); calculate(); });
    ["loan-percent", "interest-rate", "loan-tenure", "daily-distance", "petrol-price"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.addEventListener("input", calculate); el.addEventListener("change", calculate); }
    });
    loadBike();
  }

  /* Tracking demo */
  var tr = $(".trackform");
  if (tr) tr.addEventListener("submit", function (e) {
    e.preventDefault(); var v = $("#trk").value.trim().toUpperCase(), o = $(".trackout");
    if (!/^[A-Z]{2}\d{6,}$/.test(v)) { $("#trk").setAttribute("aria-invalid", "true"); o.innerHTML = '<p class="err">Enter a tracking number like SL123456 (demo).</p>'; return; }
    $("#trk").setAttribute("aria-invalid", "false");
    var steps = ["Picked up", "At sorting hub", "In transit", "Out for delivery", "Delivered"], k = (+v.slice(-1)) % 5;
    o.innerHTML = '<p class="small">Demo result for ' + v + '. Connect your courier system to show real data.</p><ol class="tsteps">' + steps.map(function (s, i) { return '<li class="' + (i <= k ? "done" : "") + '">' + s + "</li>"; }).join("") + "</ol>";
  });

  /* Forms (demo until connected to Formspree) */
  $$("form[data-demo]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      var bad = null, msg = $(".fmsg", f);
      $$("[required]", f).forEach(function (i) { var ok = i.value.trim() !== "" && (i.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value)) && (i.type !== "tel" || /^[0-9+\s-]{8,}$/.test(i.value)); i.setAttribute("aria-invalid", !ok); if (!ok && !bad) bad = i; });
      if (bad) { e.preventDefault(); bad.focus(); if (msg) msg.textContent = "Please fill in the highlighted fields."; return; }
      if ((f.action || "").indexOf("your-form-id") > -1) { e.preventDefault(); if (msg) msg.textContent = "Thank you! This demo form sends nothing until you add your Formspree id (see README)."; f.reset(); }
    });
  });
  /* Prefill enquiry topic from ?s= */
  var m = /[?&]s=([^&]+)/.exec(location.search), sel = $("#f-topic");
  if (m && sel) { var v = decodeURIComponent(m[1].replace(/\+/g, " ")); $$("option", sel).forEach(function (o) { if (o.value === v) sel.value = v; }); }
})();
