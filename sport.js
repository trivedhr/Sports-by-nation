// Renders a single sport's page (sports/<slug>/index.html).
(function () {
  const sportName = document.body.dataset.sport;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const flag = (code) => code.toUpperCase().replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));

  const all = window.COUNTRIES.filter((c) => c.s.includes(sportName)).sort((a, b) => a.n.localeCompare(b.n));
  [...new Set(all.map((c) => c.r))].sort().forEach((r) => $("region").add(new Option(r, r)));

  const card = (d) => `<article class="card">
      <h3><span class="flag" aria-hidden="true">${flag(d.c)}</span>${esc(d.n)}</h3>
      <div class="region">${esc(d.r)}</div>
      <ul class="sports">${d.s.map((s) => `<li class="${s === sportName ? "top" : ""}">${esc(s)}</li>`).join("")}</ul>
      <p>${esc(d.w)}</p>
    </article>`;

  function render() {
    const q = $("search").value.trim().toLowerCase();
    const r = $("region").value;
    const rows = all.filter((c) => (!r || c.r === r) && (!q || c.n.toLowerCase().includes(q)));
    const top = rows.filter((c) => c.s[0] === sportName);
    const also = rows.filter((c) => c.s[0] !== sportName);
    $("top").innerHTML = top.map(card).join("");
    $("also").innerHTML = also.map(card).join("");
    $("top-section").hidden = !top.length;
    $("also-section").hidden = !also.length;
    $("count").textContent = `${rows.length} of ${all.length} countries`;
  }
  ["search", "region"].forEach((id) => $(id).addEventListener("input", render));
  render();
})();
