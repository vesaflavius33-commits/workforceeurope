"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { FIRST_PAGE, useAccountInfo } from "./account";
import { HOME_UI } from "./home-ui";
import { useLanguage } from "./i18n";
import { LoginForm } from "./login-form";
import { HomeLaunchOffer } from "./plans";
import { SectorTiles } from "./sectors";
import { useTickerControls } from "./ticker-controls";
import { PageShell } from "./ui";

const DESKTOP_WEB_QUERY = "(min-width: 1024px)";
const STANDALONE_QUERY = "(display-mode: standalone)";

function subscribeDesktopWeb(callback: () => void) {
  const desktop = window.matchMedia(DESKTOP_WEB_QUERY);
  const standalone = window.matchMedia(STANDALONE_QUERY);
  desktop.addEventListener("change", callback);
  standalone.addEventListener("change", callback);
  return () => {
    desktop.removeEventListener("change", callback);
    standalone.removeEventListener("change", callback);
  };
}

function isDesktopWeb() {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return window.matchMedia(DESKTOP_WEB_QUERY).matches &&
    !window.matchMedia(STANDALONE_QUERY).matches &&
    !iosStandalone;
}

function desktopWebOnServer() {
  return false;
}

export function Home({ offerOpen }: { offerOpen: boolean }) {
  const language = useLanguage();
  const copy = HOME_UI[language];
  const { account, admin } = useAccountInfo();
  const router = useRouter();
  const showHeroLogin = useSyncExternalStore(subscribeDesktopWeb, isDesktopWeb, desktopWebOnServer);
  const heroSlides = copy.showcase.map((slide, index) => ({
    ...slide,
    image: [
      "/hero-colaborari.jpg",
      "/ticker-colleagues.jpg",
      "/ticker-team-meeting.jpg",
      "/hero-colaborari.jpg",
      "/ticker-workshop.jpg",
      "/ticker-colleagues.jpg",
    ][index],
  }));
  const tickerControls = useTickerControls(heroSlides.length);
  const categoryTicker = (
    <SectorTiles ticker {...tickerControls} />
  );

  useEffect(() => {
    if (account) router.replace(admin ? "/admin" : FIRST_PAGE[account]);
  }, [account, admin, router]);

  if (account) return null;

  return (
    <PageShell width="max-w-4xl">
      <div className="home-presentation welcome-page">
        {showHeroLogin && categoryTicker}
        <section className="home-hero welcome-hero">
          <div className="welcome-hero-copy">
            <h1>{copy.titleTop} <span>{copy.titleAccent}</span></h1>
            <p>{copy.intro}</p>
            <div className="home-actions">
              <Link href="/inregistrare" className="home-join home-worker">{copy.workerJoin}</Link>
              <Link href="/aziende?nou" className="home-join home-company">{copy.companyJoin}</Link>
            </div>
          </div>
          {showHeroLogin && (
            <section className="home-login welcome-login welcome-login-hero">
              <div>
                <h2>{copy.login}</h2>
                <p>{copy.loginIntro}</p>
              </div>
              <LoginForm styled />
            </section>
          )}
        </section>
        <div
          className="welcome-hero-showcase"
          role="region"
          aria-label={`${copy.explore}. Use the arrow keys or drag to browse.`}
          tabIndex={0}
          {...tickerControls}
        >
          <div className="hero-ticker">
            <div className="hero-ticker-track ticker-track" data-slide-count={heroSlides.length} data-drag-direction="left">
              {heroSlides.map((slide, index) => (
                <div className="hero-ticker-slide" key={`slide-${index}`}>
                  <Image
                    src={slide.image}
                    alt=""
                    fill
                    sizes="100vw"
                    loading="eager"
                    fetchPriority={index === 0 ? "high" : "auto"}
                    className="hero-ticker-photo"
                  />
                  <span>{slide.eyebrow}</span>
                  <strong>{slide.title}</strong>
                  <p>{slide.body}</p>
                </div>
              ))}
              {heroSlides.map((slide, index) => (
                <div className="hero-ticker-slide" key={`slide-copy-${index}`} aria-hidden="true">
                  <Image src={slide.image} alt="" fill sizes="100vw" loading="eager" className="hero-ticker-photo" />
                  <span>{slide.eyebrow}</span>
                  <strong>{slide.title}</strong>
                  <p>{slide.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {!showHeroLogin && categoryTicker}

        <HomeLaunchOffer initial={offerOpen} />

        {!showHeroLogin && (
          <section className="home-login welcome-login">
            <div>
              <h2>{copy.login}</h2>
              <p>{copy.loginIntro}</p>
            </div>
            <LoginForm styled />
          </section>
        )}
      </div>
    </PageShell>
  );
}