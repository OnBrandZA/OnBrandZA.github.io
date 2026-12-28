const $ = id => document.getElementById(id);
function choose(group, update) {
  const buttons = [...$(group).querySelectorAll("button")];
  for (const button of buttons) {
    button.onclick = () => {
      buttons.forEach(b => b.setAttribute("aria-pressed", b === button));
      update(+button.dataset.n);
    };
  }
  update(+buttons.find(b => b.getAttribute("aria-pressed") === "true").dataset.n);
}

const lap = $("lap");
function plot() {
  const start = +lap.min, current = +lap.value, row = data.race[current-1];
  const ceiling = start === 43 ? 8 : 36;
  const x = n => 38 + (n-start)*504/(63-start);
  const y = ms => 160 - ms*144/(ceiling*1000);
  const points = data.race.slice(start-1).map(d => x(d.lap)+","+y(d.gap)).join(" ");
  const ticks = start === 43 ? [43,48,53,58,63] : [1,10,20,30,40,50,63];
  const px = x(current), py = y(row.gap);
  $("plot").innerHTML = `
    <defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#ff795f" stop-opacity=".34"/><stop offset="100%" stop-color="#ff795f" stop-opacity=".01"/></linearGradient></defs>
    <g fill="#c4d1db" font-family="Consolas, monospace" font-size="14">
    ${[0,1,2,3,4].map(i=>`<path d="M38 ${160-i*36}h504" stroke="#395062" stroke-dasharray="4 4"/><text x="23" y="${165-i*36}" text-anchor="end">${i*ceiling/4}</text>`).join("")}
    ${ticks.map(n=>`<text x="${x(n)}" y="185" text-anchor="middle">${n}</text>`).join("")}
    </g>
    <polygon points="38,160 ${points} 542,160" fill="url(#fill)"/>
    <polyline points="${points}" fill="none" stroke="#ff795f" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M${px} 12V160" stroke="#fff" stroke-opacity=".64" stroke-dasharray="3 4"/>
    <circle cx="${px}" cy="${py}" r="6" fill="#ff795f" stroke="#fff" stroke-width="2"/>`;
  $("gap").textContent = (row.gap/1000).toFixed(3) + " s";
  $("laplabel").textContent = "Lap " + current;
  $("timing").textContent = "Norris on lap " + current;
  const delta = row.ver-row.nor;
  $("gain").textContent = (Math.abs(delta)/1000).toFixed(3) + " s " + (delta>0?"faster":delta<0?"slower":"level");
  lap.setAttribute("aria-valuetext", "Lap "+current+", gap "+$("gap").textContent);
}
choose("window", n => { lap.min = n; plot(); });
lap.oninput = plot;
$("plot").onclick = e => {
  const bounds = $("plot").getBoundingClientRect();
  lap.value = +lap.min + ((e.clientX-bounds.left)*560/bounds.width-38)/504*(63-lap.min);
  plot();
};

const money = cents => new Intl.NumberFormat("en-ZA",{style:"currency",currency:"ZAR"}).format(cents/100);
const exceptions = data.close.slice(1);
$("matched").textContent = (100*data.close[0].count/data.close.reduce((t,r)=>t+r.count,0)).toFixed(1)+"%";
$("net").textContent = money(data.close.reduce((t,r)=>t+r.bank-r.journal,0));
const maxCount = Math.max(...exceptions.map(r=>r.count));
$("categories").innerHTML = exceptions.map((r,i)=>`<button data-n="${i}" aria-pressed="${i===0}">${r.status}<span><em style="width:${100*r.count/maxCount}%"></em></span><b>${r.count}</b></button>`).join("");
choose("categories", i => {
  const r = exceptions[i];
  $("examples").innerHTML = "Sample IDs · "+r.examples.join(" / ")+"<br>Group difference · "+money(r.bank-r.journal);
});
choose("day", h => {
  const rows = data.alerts[h];
  $("queue").innerHTML = rows.map(r=>`<tr><td>${r.channel}</td><td>${r.pending}</td><td>${r.overdue}</td><td>${r.overdue_pct.toFixed(1)}%</td><td>${r.high_overdue}</td></tr>`).join("");
  $("first").textContent = "Review "+rows[0].channel+" first. "+rows[0].high_overdue+" high-priority cases are overdue.";
});

const reader = document.querySelector("dialog");
$("dismiss").onclick = () => reader.close();
function appendText(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  $("document").append(element);
  return element;
}
function articleText(text) {
  for (let line of text.split("\n")) {
    if (!line || line.startsWith("| ---")) continue;
    const tag = line.startsWith("# ") ? "h3" : line.startsWith("## ") ? "h4" : line.startsWith("|") ? "pre" : "p";
    const block = appendText(tag, "");
    line = line.replace(/^#+ /, "").replaceAll("**","").replaceAll(String.fromCharCode(96),"");
    for (const part of line.split(/(\[[^\]]+\]\([^)]+\))/)) {
      const match = part.match(/^\[(.+)\]\((.+)\)$/);
      if (match && match[2].startsWith("https://")) {
        const link = document.createElement("a");
        link.href = match[2];
        link.textContent = match[1];
        block.append(link);
      } else block.append(match ? match[1] : part);
    }
  }
}
for (const anchor of document.querySelectorAll(".links a")) {
  const path = anchor.getAttribute("href");
  anchor.onclick = event => {
    if (event.ctrlKey || event.metaKey || !sources[path]) return;
    event.preventDefault();
    $("document").replaceChildren();
    $("docname").textContent = path.split("/").at(-1);
    $("download").href = URL.createObjectURL(new Blob([sources[path]], {type:"text/plain"}));
    $("download").download = path.split("/").at(-1);
    if (path.endsWith(".md")) articleText(sources[path]);
    else if (path.endsWith(".bim")) {
      const table = JSON.parse(sources[path]).model.tables[0];
      appendText("h3","DAX measures");
      for (const m of table.measures) {
        appendText("h4",m.name);
        appendText("pre",m.expression);
      }
      appendText("h3","Power Query");
      appendText("pre",table.partitions[0].source.expression.join("\n"));
    } else appendText("pre",sources[path]);
    reader.showModal();
    reader.scrollTop = 0;
  };
}
