/* =====================================================
   KLINIK SMIL: JAVASCRIPT TIL ALLE SIDER
   A. Mobilmenu (alle sider)
   
   B. "Åbent nu"-mærke (kun forsiden)
   ===================================================== */


/* ========== A. MOBILMENU ========== */

// Sæt class="js" på <html>. Så ved CSS'en, at JavaScript kører,
// og først DA skjules menuen bag knappen.
document.documentElement.classList.add("js");

const menuKnap = document.querySelector(".menu-knap");
const menu = document.querySelector("#hovedmenu");

// addEventListener = "når der sker [click] på knappen, så kør denne funktion".
// Funktionen kører IKKE nu, men hver eneste gang nogen klikker.
menuKnap.addEventListener("click", function () {
  const erAaben = menu.classList.toggle("aaben");
menuKnap.setAttribute("aria-expanded", erAaben);
});

// Klikker man på et link i menuen, så luk den igen
menu.addEventListener("click", function (haendelse) {
  if (haendelse.target.closest("a")) {
    menu.classList.remove("aaben");              // fjern klassen
    menuKnap.setAttribute("aria-expanded", false);
  }
});
/* ========== B. "ÅBENT NU"-MÆRKE ========== */


/* ---------- 1. HVAD ER KLOKKEN? ----------
   new Date() = "lige nu". Den kender dato, ugedag og klokkeslæt.
   const = en boks med et navn, som vi lægger en værdi i (og ikke ændrer bagefter). */
const nu = new Date();

// getDay() giver ugedagen som et TAL:
// 0 = søndag, 1 = mandag, 2 = tirsdag, 3 = onsdag, 4 = torsdag, 5 = fredag, 6 = lørdag
const dag = nu.getDay();

// Klokkeslættet som ét decimaltal, så det er nemt at sammenligne:
// 08:00 = 8,   14:30 = 14.5,   15:59 = 15.98
const time = nu.getHours() + nu.getMinutes() / 60;


/* ---------- 2. HAR KLINIKKEN ÅBENT? ----------
   En FUNKTION er en lille maskine: du giver den noget (dag og time),
   og den giver et svar tilbage med "return".
   Her skal svaret være true (åbent) eller false (lukket).

   Åbningstider fra kundebriefen:
     Mandag-Torsdag  08-16   (dag 1, 2, 3, 4)
     Fredag          08-14   (dag 5)
     Lørdag-Søndag   lukket  (dag 6 og 0)                                  */
function erAabent(dag, time) {
if (dag >= 1 && dag <= 4 && time >= 8 && time < 16){
  return true;
}

  if (dag === 5 && time >= 8 && time < 14){
  return true;
}

  return false;
}

/* ---------- 3. VIS SVARET PÅ SIDEN ----------
   querySelector finder et element i HTML'en, præcis som en CSS-vælger. */
const status = document.querySelector("#status");

// Kun forsiden har et #status-felt. På behandlinger.html finder querySelector
// ingenting (null), og så skal vi springe over, ellers går scriptet i stå.
if (status) {
  if (erAabent(dag, time)) {
    status.textContent = "Åbent nu";     // skriver tekst ind i elementet
    status.classList.add("aaben");       // giver det class="aaben" → grøn i CSS
  } else {
    status.textContent = "Lukket nu";
    status.classList.add("lukket");      // class="lukket" → rød i CSS
  }
}
/* ========== C. AFSNIT GLIDER FREM ========== */
// Alle afsnit undtagen det øverste og den røde advarselsboks
const afsnit = document.querySelectorAll("main > *:not(:first-child, .vigtigt)");

const vagt = new IntersectionObserver(function (maalinger) {
  maalinger.forEach(function (maaling) {
    if (!maaling.isIntersecting) return;                 // ikke på skærmen endnu
    maaling.target.classList.replace("venter", "vises");  // den nye klasse
    vagt.unobserve(maaling.target);                      // kun første gang
  });
}, { rootMargin: "0px 0px -15% 0px" });

afsnit.forEach(function (et) {
  et.classList.add("venter");
  vagt.observe(et);
});
