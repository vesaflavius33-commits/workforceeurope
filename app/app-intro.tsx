import { DEFAULT_LANGUAGE, LANGUAGES, type Language } from "./languages";

// Ecranul de deschidere al aplicației instalate pe telefon: imaginea firmei, pe tot ecranul,
// cu un mesaj scurt dedesubt. Apare doar în aplicație (nu în browser), o singură dată la fiecare
// pornire; o atingere îl închide mai repede. Stilul și durata sunt în globals.css.
const MESSAGES: Record<Language, { title: string; text: string }> = {
  ro: {
    title: "Munca bună începe cu încredere",
    text: "Aducem împreună oamenii harnici și firmele serioase",
  },
  en: {
    title: "Good work starts with trust",
    text: "We bring hard-working people and reliable companies together",
  },
  it: {
    title: "Il buon lavoro nasce dalla fiducia",
    text: "Uniamo persone capaci e aziende serie",
  },
  de: {
    title: "Gute Arbeit beginnt mit Vertrauen",
    text: "Wir bringen fleißige Menschen und seriöse Firmen zusammen",
  },
};

// Rulează înainte de a se vedea pagina: alege limba (ca în app/i18n) și pornește
// numărătoarea abia după ce s-a încărcat imaginea.
const script = `(function(){
var d=document.documentElement,langs=${JSON.stringify(Object.keys(LANGUAGES))},l=null;
if(!matchMedia("(display-mode: standalone)").matches&&!navigator.standalone)return;
try{if(sessionStorage.getItem("intro")){d.dataset.intro="vazut";return}sessionStorage.setItem("intro","1")}catch(e){}
try{l=localStorage.getItem("language")}catch(e){}
if(langs.indexOf(l)<0)l=(navigator.languages||[]).map(function(x){return x.slice(0,2).toLowerCase()}).find(function(x){return langs.indexOf(x)>=0})||"${DEFAULT_LANGUAGE}";
d.dataset.introLang=l;
addEventListener("pointerdown",function(){d.dataset.intro="vazut"},{once:true});
var i=new Image();i.onload=function(){if(!d.dataset.intro)d.dataset.intro="gata"};
i.src=matchMedia("(orientation: landscape)").matches?"/aplicatie/deschidere-lat.webp":"/aplicatie/deschidere.webp";
})()`;

export function AppIntro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <div className="app-intro" aria-hidden>
        {Object.entries(MESSAGES).map(([language, message]) => (
          <div key={language} data-language={language} className="app-intro-message">
            <p className="app-intro-title">{message.title}</p>
            <p className="app-intro-text">{message.text}</p>
          </div>
        ))}
      </div>
    </>
  );
}
