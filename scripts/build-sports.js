#!/usr/bin/env node
// Generates one folder per sport under sports/<slug>/ with:
//   index.html  - a web page listing the countries for that sport
//   README.md   - the same list, readable directly on GitHub
// plus sports/README.md and sports/index.html as an index of all sports.
// Run from the repo root after editing data.js:  node scripts/build-sports.js
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
global.window = {};
require(path.join(root, "data.js"));
const countries = window.COUNTRIES.slice().sort((a, b) => a.n.localeCompare(b.n));

const slug = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const md = (s) => s.replace(/\|/g, "\\|");

// Collect sports
const sports = {};
for (const c of countries) {
  c.s.forEach((s, i) => {
    (sports[s] ||= { name: s, top: [], also: [] })[i === 0 ? "top" : "also"].push(c);
  });
}
const list = Object.values(sports).sort(
  (a, b) => b.top.length - a.top.length || b.top.length + b.also.length - (a.top.length + a.also.length) || a.name.localeCompare(b.name)
);

const sportsDir = path.join(root, "sports");
fs.rmSync(sportsDir, { recursive: true, force: true });
fs.mkdirSync(sportsDir);

for (const sp of list) {
  const dir = path.join(sportsDir, slug(sp.name));
  fs.mkdirSync(dir);

  fs.writeFileSync(
    path.join(dir, "index.html"),
    `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(sp.name)} | Sports by Nation</title>
  <link rel="stylesheet" href="../../style.css" />
</head>
<body data-sport="${esc(sp.name)}">
  <header>
    <p class="crumbs"><a href="../../index.html">Sports by Nation</a> / <a href="../index.html">All sports</a></p>
    <h1>${esc(sp.name)}</h1>
    <p class="sub">Number one sport in ${sp.top.length} ${sp.top.length === 1 ? "country" : "countries"}, and a major sport in ${sp.also.length} more.</p>
  </header>
  <main>
    <section class="controls" aria-label="Filters">
      <input id="search" type="search" placeholder="Search a country…" aria-label="Search" />
      <select id="region" aria-label="Region"><option value="">All regions</option></select>
      <span id="count" class="count"></span>
    </section>
    <section id="top-section"><h2>Number one sport in</h2><div id="top" class="grid"></div></section>
    <section id="also-section"><h2>Also a major sport in</h2><div id="also" class="grid"></div></section>
  </main>
  <footer>Popularity is approximate and mixes how many people play with how many follow.</footer>
  <script src="../../data.js"></script>
  <script src="../../sport.js"></script>
</body>
</html>
`
  );

  const table = (rows) =>
    rows.length
      ? "| Country | Region | Other major sports | Why |\n| --- | --- | --- | --- |\n" +
        rows
          .map((c) => `| ${md(c.n)} | ${c.r} | ${md(c.s.filter((s) => s !== sp.name).join(", ") || "-")} | ${md(c.w)} |`)
          .join("\n") +
        "\n"
      : "_None._\n";

  fs.writeFileSync(
    path.join(dir, "README.md"),
    `# ${sp.name}

Number one sport in **${sp.top.length}** ${sp.top.length === 1 ? "country" : "countries"}, and a major sport in **${sp.also.length}** more.
Open [index.html](index.html) for the interactive page.

## Number one sport in

${table(sp.top)}
## Also a major sport in

${table(sp.also)}
_Generated from [data.js](../../data.js) by \`node scripts/build-sports.js\`._
`
  );
}

// Index of all sports
fs.writeFileSync(
  path.join(sportsDir, "README.md"),
  `# All sports

| Sport | Number one in | Also major in |
| --- | --- | --- |
${list.map((sp) => `| [${md(sp.name)}](${slug(sp.name)}/) | ${sp.top.length} | ${sp.also.length} |`).join("\n")}

_Generated from [data.js](../data.js) by \`node scripts/build-sports.js\`._
`
);

fs.writeFileSync(
  path.join(sportsDir, "index.html"),
  `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>All sports | Sports by Nation</title>
  <link rel="stylesheet" href="../style.css" />
</head>
<body>
  <header>
    <p class="crumbs"><a href="../index.html">Sports by Nation</a></p>
    <h1>All sports</h1>
    <p class="sub">${list.length} sports, each with its own page.</p>
  </header>
  <main>
    <div class="sport-index">
${list
  .map(
    (sp) => `      <a class="sport-link" href="${slug(sp.name)}/index.html"><strong>${esc(sp.name)}</strong><span>No. 1 in ${sp.top.length} · major in ${sp.also.length}</span></a>`
  )
  .join("\n")}
    </div>
  </main>
  <footer>Popularity is approximate and mixes how many people play with how many follow.</footer>
</body>
</html>
`
);

// Slug map for the main page's links
fs.writeFileSync(
  path.join(root, "sports-index.js"),
  "// Generated by scripts/build-sports.js\nwindow.SPORT_SLUGS = " +
    JSON.stringify(Object.fromEntries(list.map((sp) => [sp.name, slug(sp.name)])), null, 2) +
    ";\n"
);

console.log(`Generated ${list.length} sport folders in sports/`);
