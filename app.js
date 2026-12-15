(function () {
  const data = window.COUNTRIES.slice().sort((a, b) => a.n.localeCompare(b.n));
  const $ = (id) => document.getElementById(id);
  const search = $("search"), region = $("region"), sport = $("sport");

  const flag = (code) =>
    code.toUpperCase().replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Fill filters
  [...new Set(data.map((d) => d.r))].sort().forEach((r) => region.add(new Option(r, r)));
  const topCounts = {};
  data.forEach((d) => (topCounts[d.s[0]] = (topCounts[d.s[0]] || 0) + 1));
  const topSports = Object.entries(topCounts).sort((a, b) => b[1] - a[1]);
  topSports.forEach(([s, n]) => sport.add(new Option(`${s} (${n})`, s)));

  // Summary bars
  const max = topSports[0][1];
  $("summary").innerHTML = topSports
    .map(
      ([s, n]) => `<button class="bar" data-sport="${esc(s)}" title="Show countries where ${esc(s)} is number one">
        <span class="bar-label">${esc(s)}</span>
        <span class="bar-track"><span class="bar-fill" style="width:${(n / max) * 100}%"></span></span>
        <span class="bar-num">${n}</span></button>`
    )
    .join("");
  $("summary").addEventListener("click", (e) => {
    const b = e.target.closest(".bar");
    if (!b) return;
    sport.value = sport.value === b.dataset.sport ? "" : b.dataset.sport;
    render();
  });

  function render() {
    const q = search.value.trim().toLowerCase();
    const rows = data.filter(
      (d) =>
        (!region.value || d.r === region.value) &&
        (!sport.value || d.s[0] === sport.value) &&
        (!q || d.n.toLowerCase().includes(q) || d.s.some((s) => s.toLowerCase().includes(q)))
    );
    $("count").textContent = `${rows.length} of ${data.length} countries`;
    document.querySelectorAll(".bar").forEach((b) => b.classList.toggle("active", b.dataset.sport === sport.value));
    $("grid").innerHTML = rows.length
      ? rows
          .map(
            (d) => `<article class="card">
          <h3><span class="flag" aria-hidden="true">${flag(d.c)}</span>${esc(d.n)}</h3>
          <div class="region">${esc(d.r)}</div>
          <ul class="sports">${d.s
            .map((s, i) => `<li class="${i === 0 ? "top" : ""}"><a href="sports/${(window.SPORT_SLUGS || {})[s]}/index.html">${esc(s)}</a></li>`)
            .join("")}</ul>
          <p>${esc(d.w)}</p>
        </article>`
          )
          .join("")
      : `<p class="empty">No countries match.</p>`;
  }

  [search, region, sport].forEach((el) => el.addEventListener("input", render));
  render();
})();
