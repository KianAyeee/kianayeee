const HOME = "/";
document.querySelectorAll("[data-home]").forEach(a => a.href = HOME + (a.dataset.home || ""));

const path = location.protocol === "file:" ? "/this-page"
  : (location.pathname.length > 40 ? location.pathname.slice(0, 39) + "…" : location.pathname);
document.getElementById("p1").textContent = path;
document.getElementById("p2").textContent = path;

const readout = document.getElementById("readout"), radar = document.getElementById("radar");
let scans = 0, busy = false;
function result(){
  scans++;
  readout.innerHTML = `scan ${scans} · <span class="bad">0 pages found</span> at <b></b>${scans === 1 ? " · click the 0 to scan again" : ""}`;
  readout.querySelector("b").textContent = path;
}
setTimeout(result, 1600);

radar.addEventListener("click", () => {
  if (busy) return; busy = true;
  const p = document.createElement("span"); p.className = "ping"; radar.appendChild(p); setTimeout(() => p.remove(), 950);
  readout.innerHTML = `scanning <b></b> again …`; readout.querySelector("b").textContent = path;
  setTimeout(() => { result(); busy = false; }, 900);
});
