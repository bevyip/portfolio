import React, { useState, useRef, useLayoutEffect, useMemo } from "react";
import { gsap } from "gsap";
import Footer from "../../components/Footer/Footer";
import PlayBentoGridNatural from "../../components/Work/PlayBentoGrid";
import PixelCat from "../../components/PixelCat/PixelCat";
import { useLoader } from "../../context/LoaderContext";
import {
  HOME_FILTERS,
  getHomeGridPositions,
  getHomeGridProjects,
} from "../../data/homeGrid";
import salesforceLogo from "../../assets/img/logo-stickers/salesforce-logo.png";
import confidoLogo from "../../assets/img/logo-stickers/confido-logo.png";
import googleLogo from "../../assets/img/logo-stickers/google-logo.png";
import "./Home.css";

// Synced navbar entrance timing on Home (return / non-loader visits)
export const LANDING_NAV_DELAY = 1.48;
export const LANDING_NAV_DURATION = 0.86;

const Home = () => {
  const { introPhase, isLoaderActive, setIntroPhase } = useLoader();
  const [projectFilter, setProjectFilter] = useState("all");
  const filterRef = useRef(null);
  const workSectionRef = useRef(null);
  const [filterIndicator, setFilterIndicator] = useState({
    left: 0,
    top: 0,
    width: 0,
  });
  const heroTitleRef = useRef(null);
  const bioRef = useRef(null);
  const landingCatRef = useRef(null);
  const homeGridProjects = useMemo(
    () => getHomeGridProjects(projectFilter),
    [projectFilter],
  );
  const homeGridPositions = useMemo(
    () => getHomeGridPositions(projectFilter),
    [projectFilter],
  );

  useLayoutEffect(() => {
    const root = filterRef.current;
    if (!root) return undefined;

    const measure = () => {
      const active = root.querySelector(".home-project-filter-btn.is-active");
      if (!active) return;
      setFilterIndicator({
        left: active.offsetLeft,
        top: active.offsetTop + active.offsetHeight - 1,
        width: active.offsetWidth,
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [projectFilter]);

  // Landing entrance: unified Boba -> Landing Text -> Nav -> Work (1-2-3 bento) choreography
  // for BOTH first-visit post-loader handoff ("reveal") and non-loader visits/returns ("idle").
  useLayoutEffect(() => {
    const titleEl = heroTitleRef.current;
    const bioEl = bioRef.current;
    const cat = landingCatRef.current;
    if (!titleEl || !bioEl || !cat) return undefined;

    const titleLines = titleEl.querySelectorAll(".home-hero-line-inner");
    const bioLine = bioEl.querySelector(".home-bio-line-inner");
    if (!titleLines.length || !bioLine) return undefined;

    const getVisibleBentoCards = () => {
      const workEl = workSectionRef.current;
      if (!workEl) return [];
      const isDesktop = window.innerWidth >= 1024;
      const rootSelector = isDesktop
        ? ".home-play-bento-grid-natural-desktop .home-play-bento-natural-col > *"
        : ".home-play-bento-grid-natural-mobile > *";
      const cards = Array.from(workEl.querySelectorAll(rootSelector));
      // Sort in reading order (row-by-row, left-to-right) for desktop 3-column bento!
      if (isDesktop) {
        cards.sort((a, b) => {
          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          const rowDiff = Math.round(ra.top / 48) - Math.round(rb.top / 48);
          return rowDiff !== 0 ? rowDiff : ra.left - rb.left;
        });
      }
      return cards;
    };

    // While first-visit loader or soft lens is running: keep cat positioned at final y=0 (opacity 0)
    // so PortfolioLoader measures its exact resting pixel box, and hold hero/work hidden cleanly.
    if (introPhase === "loader" || introPhase === "lens") {
      gsap.set(titleLines, { y: "120%", opacity: 0, pointerEvents: "none" });
      gsap.set(bioLine, { y: "120%", opacity: 0, pointerEvents: "none" });
      gsap.set(cat, { opacity: 0, y: 0, pointerEvents: "none" });
      if (filterRef.current) {
        gsap.set(filterRef.current, { opacity: 0, y: 10, pointerEvents: "none" });
      }
      const cards = getVisibleBentoCards();
      if (cards.length) {
        gsap.set(cards, { opacity: 0, y: 18, scale: 0.985, pointerEvents: "none" });
      }
      return undefined;
    }

    // Coordinated first-visit reveal right after Boba lands and the soft circular lens settles!
    if (introPhase === "reveal") {
      // 1-frame pixel-locked handoff to live PixelCat; keep hero & bio 100% hidden until rise starts
      gsap.set(cat, { opacity: 1, y: 0, clearProps: "pointerEvents" });
      gsap.set(titleLines, { y: "120%", opacity: 0, pointerEvents: "none" });
      gsap.set(bioLine, { y: "120%", opacity: 0, pointerEvents: "none" });
      if (filterRef.current) {
        gsap.set(filterRef.current, { opacity: 0, y: 10, pointerEvents: "none" });
      }

      const cards = getVisibleBentoCards();
      if (cards.length) {
        gsap.set(cards, { opacity: 0, y: 18, scale: 0.985, pointerEvents: "none" });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(titleLines, { clearProps: "pointerEvents" });
          gsap.set(bioLine, { clearProps: "pointerEvents" });
          if (filterRef.current) {
            gsap.set(filterRef.current, {
              clearProps: "transform,opacity,pointerEvents",
            });
          }
          if (cards.length) {
            gsap.set(cards, { clearProps: "transform,opacity,pointerEvents" });
          }
          setIntroPhase("done");
        },
      });

      // Slight breathing pause (+0.65s after lens settles), then both hero lines rise TOGETHER, followed by bio (+0.93s)
      tl.to(
        titleLines,
        {
          y: 0,
          opacity: 1,
          duration: 0.92,
          ease: "power4.out",
          onComplete: () => gsap.set(titleLines, { clearProps: "pointerEvents" }),
        },
        0.65,
      ).to(
        bioLine,
        {
          y: 0,
          opacity: 1,
          duration: 0.86,
          ease: "power3.out",
          onComplete: () => gsap.set(bioLine, { clearProps: "pointerEvents" }),
        },
        0.93,
      );

      // Navbar glides downward at 1.63s (coordinated in Nav.jsx), then Work filters (+2.37s) & Bento cards (+2.57s, 115ms stagger)
      if (filterRef.current) {
        const filterEl = filterRef.current;
        tl.to(
          filterEl,
          {
            opacity: 1,
            y: 0,
            duration: 0.56,
            ease: "power2.out",
            onComplete: () =>
              gsap.set(filterEl, { clearProps: "transform,opacity,pointerEvents" }),
          },
          2.37,
        );
      }

      cards.forEach((card, index) => {
        tl.to(
          card,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.76,
            ease: "power3.out",
            onComplete: () =>
              gsap.set(card, { clearProps: "transform,opacity,pointerEvents" }),
          },
          2.57 + index * 0.115,
        );
      });

      return () => tl.kill();
    }

    // Returning / non-loader visit (introPhase === "idle") — EXACT SAME sequence:
    // 1. Boba component -> 2. Landing text (hero lines together + bio) -> 3. Nav -> 4. Work filter + Bento cards 1, 2, 3!
    if (introPhase === "idle") {
      gsap.set(cat, { opacity: 0, y: 24, pointerEvents: "none" });
      gsap.set(titleLines, { y: "120%", opacity: 0, pointerEvents: "none" });
      gsap.set(bioLine, { y: "120%", opacity: 0, pointerEvents: "none" });
      if (filterRef.current) {
        gsap.set(filterRef.current, { opacity: 0, y: 10, pointerEvents: "none" });
      }
      const cards = getVisibleBentoCards();
      if (cards.length) {
        gsap.set(cards, { opacity: 0, y: 18, scale: 0.985, pointerEvents: "none" });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(cat, { clearProps: "pointerEvents" });
          gsap.set(titleLines, { clearProps: "pointerEvents" });
          gsap.set(bioLine, { clearProps: "pointerEvents" });
          if (filterRef.current) {
            gsap.set(filterRef.current, {
              clearProps: "transform,opacity,pointerEvents",
            });
          }
          if (cards.length) {
            gsap.set(cards, { clearProps: "transform,opacity,pointerEvents" });
          }
        },
      });

      // 1. Boba comes in first
      tl.to(
        cat,
        {
          opacity: 1,
          y: 0,
          duration: 0.68,
          ease: "power3.out",
          onComplete: () => gsap.set(cat, { clearProps: "pointerEvents" }),
        },
        0.04,
      )
        // 2. Landing text next (both hero lines together, then bio)
        .to(
          titleLines,
          {
            y: 0,
            opacity: 1,
            duration: 0.92,
            ease: "power4.out",
            onComplete: () => gsap.set(titleLines, { clearProps: "pointerEvents" }),
          },
          0.52,
        )
        .to(
          bioLine,
          {
            y: 0,
            opacity: 1,
            duration: 0.86,
            ease: "power3.out",
            onComplete: () => gsap.set(bioLine, { clearProps: "pointerEvents" }),
          },
          0.8,
        );

      // 3. Nav glides downward at 1.48s (coordinated in Nav.jsx)
      // 4. Work filters (+2.18s) & Bento cards (+2.38s, smooth 1-2-3 reading-order cascade)
      if (filterRef.current) {
        const filterEl = filterRef.current;
        tl.to(
          filterEl,
          {
            opacity: 1,
            y: 0,
            duration: 0.56,
            ease: "power2.out",
            onComplete: () =>
              gsap.set(filterEl, { clearProps: "transform,opacity,pointerEvents" }),
          },
          2.18,
        );
      }

      if (cards.length) {
        tl.to(
          cards,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.76,
            ease: "power3.out",
            onComplete: () =>
              gsap.set(cards, { clearProps: "transform,opacity,pointerEvents" }),
          },
          2.38,
        );
      }

      return () => tl.kill();
    }

    // introPhase === "done": ensure everything is cleanly visible and interactive
    gsap.set(titleLines, { y: 0, opacity: 1, clearProps: "pointerEvents" });
    gsap.set(bioLine, { y: 0, opacity: 1, clearProps: "pointerEvents" });
    gsap.set(cat, { opacity: 1, y: 0, clearProps: "pointerEvents" });
    if (filterRef.current) {
      gsap.set(filterRef.current, { clearProps: "transform,opacity,pointerEvents" });
    }
    const cards = getVisibleBentoCards();
    if (cards.length) {
      gsap.set(cards, { clearProps: "transform,opacity,pointerEvents" });
    }
    return undefined;
  }, [introPhase, setIntroPhase]);

  const combinedWorkSection = (
    <section id="work" ref={workSectionRef} className="home-work home-work--combined">
      <div className="home-work-inner page-content-shell">
        <div
          ref={filterRef}
          className="home-project-filter"
          role="group"
          aria-label="Filter projects"
        >
          <span
            className="home-project-filter-indicator"
            style={{
              width: filterIndicator.width,
              transform: `translate(${filterIndicator.left}px, ${filterIndicator.top}px)`,
            }}
            aria-hidden="true"
          />
          {HOME_FILTERS.map((filter) => {
            const isActive = projectFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                className={`home-project-filter-btn${isActive ? " is-active" : ""}`}
                onMouseDown={(event) => {
                  event.preventDefault();
                  // A focused embed is still in the document when the grid
                  // swaps. React then refocuses it and the page scrolls.
                  if (document.activeElement instanceof HTMLIFrameElement) {
                    document.activeElement.blur();
                  }
                }}
                onClick={() => {
                  if (filter.id === projectFilter) return;
                  const grid = document.querySelector(
                    ".home-play-bento-grid-natural",
                  );
                  if (grid) grid.style.minHeight = `${grid.offsetHeight}px`;
                  setProjectFilter(filter.id);
                }}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
        <div>
          <PlayBentoGridNatural
            projects={homeGridProjects}
            positions={homeGridPositions}
          />
        </div>
      </div>
    </section>
  );

  return (
    <>
      <main className="home" style={{ backgroundColor: "#fafafa" }}>
        <section id="landing" className="home-landing">
          <div className="home-landing-content page-content-shell">
            <div className="home-landing-grid">
              <div className="home-landing-inner">
                <h1 ref={heroTitleRef} className="home-hero">
                  <span className="home-hero-line">
                    <span className="home-hero-line-inner">
                      I&apos;m Beverly, a designer
                    </span>
                  </span>
                  <span className="home-hero-line">
                    <span className="home-hero-line-inner">
                      built on <em>engineering</em>.
                    </span>
                  </span>
                </h1>
                <p ref={bioRef} className="home-bio">
                  <span className="home-bio-line">
                    <span className="home-bio-line-inner">
                      Creative Technologist at{" "}
                      <a
                        href="https://the-brandidentity.com/interview/inside-google-creative-lab-how-a-small-team-helps-to-invent-the-future"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="home-company-with-logo home-landing-company-link"
                      >
                        <img
                          src={googleLogo}
                          alt=""
                          className="home-company-logo"
                          aria-hidden="true"
                        />
                        Google Creative Lab.
                      </a>
                      <br />
                      Previously coded at{" "}
                      <a
                        href="https://www.salesforce.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="home-company-with-logo home-landing-company-link"
                      >
                        <img
                          src={salesforceLogo}
                          alt=""
                          className="home-company-logo"
                          aria-hidden="true"
                        />
                        Salesforce
                      </a>
                      , designed at{" "}
                      <a
                        href="https://www.confidotech.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="home-company-with-logo home-landing-company-link"
                      >
                        <img
                          src={confidoLogo}
                          alt=""
                          className="home-company-logo"
                          aria-hidden="true"
                        />
                        Confido
                      </a>
                      .
                    </span>
                  </span>
                </p>
              </div>
              <div ref={landingCatRef} className="home-landing-cat">
                <PixelCat deferIntroBubble={isLoaderActive} />
              </div>
            </div>
          </div>
        </section>

        {combinedWorkSection}

        <Footer />
      </main>
    </>
  );
};

export default Home;
