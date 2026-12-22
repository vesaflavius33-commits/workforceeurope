import { Cinzel } from "next/font/google";
import { COUNTRY_LANGUAGE_COOKIE, DEFAULT_LANGUAGE, type Language } from "./languages";

const titleFont = Cinzel({ subsets: ["latin", "latin-ext"], weight: "700" });

// Ecranul de deschidere al aplicației instalate pe telefon: imaginea firmei, pe tot ecranul,
// cu un mesaj scurt dedesubt. Apare doar în aplicație (nu în browser), o singură dată la fiecare
// pornire; o atingere îl închide mai repede. Stilul și durata sunt în globals.css.
// Titlul se adresează firmelor, rândul de sub el oamenilor care caută de lucru.
const MESSAGES: Record<Language, { title: string; text: string }> = {
  ro: {
    title: "Oameni de încredere pentru firma ta",
    text: "Munca ta merită o firmă serioasă",
  },
  en: {
    title: "People you can trust for your company",
    text: "Your work deserves a reliable company",
  },
  it: {
    title: "Persone di fiducia per la tua azienda",
    text: "Il tuo lavoro merita un’azienda seria",
  },
  de: {
    title: "Zuverlässige Menschen für Ihre Firma",
    text: "Deine Arbeit verdient eine seriöse Firma",
  },
};

// Rulează înainte de a se vedea pagina: alege limba (ca în app/i18n), scrie mesajul și pornește
// numărătoarea abia după ce s-a încărcat imaginea. Mesajele stau aici, nu în pagină: Google nu le
// citește în patru limbi deodată.
const script = `(function(){
var d=document.documentElement,m=${JSON.stringify(MESSAGES)},langs=Object.keys(m),l=null;
if(!matchMedia("(display-mode: standalone)").matches&&!navigator.standalone)return;
try{if(sessionStorage.getItem("intro")){d.dataset.intro="vazut";return}sessionStorage.setItem("intro","1")}catch(e){}
try{l=localStorage.getItem("language")}catch(e){}
if(langs.indexOf(l)<0)l=(document.cookie.match(/(?:^|; )${COUNTRY_LANGUAGE_COOKIE}=([a-z]+)/)||[])[1];
if(langs.indexOf(l)<0)l=(navigator.languages||[]).map(function(x){return x.slice(0,2).toLowerCase()}).find(function(x){return langs.indexOf(x)>=0})||"${DEFAULT_LANGUAGE}";
document.querySelector(".app-intro-title").textContent=m[l].title;
document.querySelector(".app-intro-text").textContent=m[l].text;
addEventListener("pointerdown",function(){d.dataset.intro="vazut"},{once:true});
var i=new Image();i.onload=function(){if(!d.dataset.intro)d.dataset.intro="gata"};
i.src=matchMedia("(orientation: landscape)").matches?"/aplicatie/deschidere-lat.webp":"/aplicatie/deschidere.webp";
})()`;

export function AppIntro({ nonce }: { nonce?: string }) {
  return (
    <>
      <div className="app-intro" aria-hidden>
        <div className="app-intro-message">
          <p suppressHydrationWarning className={`app-intro-title ${titleFont.className}`} dangerouslySetInnerHTML={{ __html: "" }} />
          <p suppressHydrationWarning className="app-intro-text" dangerouslySetInnerHTML={{ __html: "" }} />
        </div>
      </div>
      <script nonce={nonce} dangerouslySetInnerHTML={{ __html: script }} />
    </>
  );
}
