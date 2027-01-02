/* KLINIK SMIL
   A. Mobilmenu   B. Åbningstider og "Åbent nu"   C. Stopsignalet
   Siden kan læses og bruges uden JavaScript. */
document.documentElement.classList.add("js");

/* ---------- A. Mobilmenu ---------- */
const top_ = document.querySelector(".top");
const menuknap = document.querySelector(".menuknap");
const menu = document.querySelector(".menu");
const fold = document.querySelector(".fold");
const bag = document.querySelectorAll("main, .bund, .oeveside, .spring");

function saetMenu(aaben) {
  if (aaben) {
    top_.scrollIntoView();
    document.documentElement.style.setProperty("--tophoejde", top_.offsetHeight + "px");
  }
  menu.classList.toggle("aaben", aaben);
  menuknap.setAttribute("aria-expanded", aaben);
  menuknap.textContent = aaben ? "Luk" : "Menu";
  document.body.classList.toggle("laast", aaben);
  bag.forEach((el) => { el.inert = aaben; });   // Tab bliver i menuen
}
menuknap.addEventListener("click", () => saetMenu(!menu.classList.contains("aaben")));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) saetMenu(false); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("aaben")) { saetMenu(false); menuknap.focus(); }
});
fold.addEventListener("click", () => {
  const aaben = document.querySelector(".under").classList.toggle("aaben");
  fold.setAttribute("aria-expanded", aaben);
});
matchMedia("(min-width: 60rem)").addEventListener("change", () => saetMenu(false));

/* ---------- B. Åbningstider ----------
   Ret tiderne her OG i kontaktafsnittet på alle sider. 0 = søndag, 1 = mandag osv. */
const TIDER = { 1: [8, 16], 2: [8, 16], 3: [8, 16], 4: [8, 16], 5: [8, 14] };
const FERIE = [];   // ferielukning, fx ["2027-07-12", "2027-07-13"]

function helligdage(aar) {
  // Påskedag (Gauss/Meeus), og dem, der følger efter den
  const a = aar % 19, b = Math.floor(aar / 100), c = aar % 100, d = Math.floor(b / 4), e = b % 4;
  const g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  const paaske = Date.UTC(aar, Math.floor(n / 31) - 1, (n % 31) + 1);
  const flyt = [-3, -2, 0, 1, 39, 49, 50].map((x) => new Date(paaske + x * 864e5).toISOString().slice(0, 10));
  // Klinikken holder også lukket grundlovsdag, juleaften og nytårsaften
  return flyt.concat(["01-01", "06-05", "12-24", "12-25", "12-26", "12-31"].map((x) => aar + "-" + x));
}
function danskTid(nu) {
  const d = {};
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    .formatToParts(nu).forEach((x) => { d[x.type] = x.value; });
  const dato = d.year + "-" + d.month + "-" + d.day;
  return { dato, dag: new Date(dato + "T00:00Z").getUTCDay(), time: +d.hour + d.minute / 60 };
}
function aabent(nu) {
  const t = danskTid(nu);
  const fri = helligdage(+t.dato.slice(0, 4)).concat(FERIE).includes(t.dato);
  const tid = fri ? null : TIDER[t.dag];
  return { ...t, fri, aaben: !!tid && t.time >= tid[0] && t.time < tid[1] };
}
function visStatus() {
  const s = aabent(new Date());
  const status = document.querySelector(".status");
  status.hidden = false;
  status.textContent = s.aaben ? "Vi har åbent nu" : s.fri ? "Vi holder lukket i dag" : "Vi har lukket nu";
  status.classList.toggle("aaben", s.aaben);
  document.querySelectorAll(".tider [data-dage]").forEach((r) => r.classList.toggle("idag", r.dataset.dage.includes(s.dag)));
  const akut = document.querySelector("#akut-lukket");   // kun forsiden
  if (akut) { akut.hidden = s.aaben; document.querySelector("#akut-aaben").hidden = !s.aaben; }
}
visStatus();
setInterval(visStatus, 60000);

/* ---------- C. Stopsignalet ----------
   Besøget går stille frem. Løfter man hånden, stopper alt, til man selv siger fortsæt. */
const stop = document.querySelector(".stop");
if (stop) {
  const trin = [...stop.querySelectorAll(".forloeb li")];
  const knap = stop.querySelector(".proev button");
  const besked = stop.querySelector(".besked");
  const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TRIN = 4500;                         // millisekunder pr. trin
  let tid = 0, sidst = 0, pause = false, synlig = false, slut = false;

  const tegn = () => trin.forEach((li, i) => {
    const f = Math.min(1, Math.max(0, tid / TRIN - i));
    li.style.setProperty("--frem", f);
    li.classList.toggle("naaet", tid / TRIN >= i);
  });
  const koer = (nu) => {
    if (pause || slut || !synlig) { sidst = 0; return; }
    if (sidst) tid += Math.min(nu - sidst, 100);
    sidst = nu;
    if (tid >= TRIN * (trin.length - 1)) {
      slut = true; knap.textContent = "Se besøget igen"; besked.textContent = "";
    }
    tegn();
    requestAnimationFrame(koer);
  };
  knap.addEventListener("click", () => {
    if (slut) { slut = false; tid = 0; knap.textContent = "Løft hånden"; }
    else {
      pause = !pause;
      stop.classList.toggle("pause", pause);
      knap.textContent = pause ? "Fortsæt" : "Løft hånden";
      besked.textContent = pause ? "Nu holder vi pause. Vi fortsætter først, når du siger til." : "";
    }
    sidst = 0;
    if (!rolig) requestAnimationFrame(koer);
  });
  if (rolig) { tid = TRIN * trin.length; tegn(); }
  else {
    new IntersectionObserver((m) => {
      synlig = m[0].isIntersecting; sidst = 0;
      if (synlig) requestAnimationFrame(koer);
    }, { threshold: 0.35 }).observe(stop);
    tegn();
  }
}
