import React, { useState, useRef } from "react";
import Footer from "../../components/Footer/Footer";
import PolaroidStack from "../../components/PolaroidStack/PolaroidStack";
import StickerPeel from "../../components/StickerPeel/StickerPeel";
import CursorPill from "../../components/CursorPill/CursorPill";
import ExperienceTimeline from "../../components/ExperienceTimeline/ExperienceTimeline";
import ExpandingPhotoRow from "../../components/ExpandingPhotoRow/ExpandingPhotoRow";
import useScrollReset from "../../hooks/useScrollReset";
import useRiseUpOnScroll from "../../hooks/useRiseUpOnScroll";
import a1 from "../../assets/img/about-pictures/a-1.png";
import a2 from "../../assets/img/about-pictures/a-2.png";
import a3 from "../../assets/img/about-pictures/a-3.png";
import a4 from "../../assets/img/about-pictures/a-4.png";
import purdueLogo from "../../assets/img/logo-stickers/purdue-logo.png";
import salesforceLogo from "../../assets/img/logo-stickers/salesforce-logo.png";
import nyuLogo from "../../assets/img/logo-stickers/nyu-logo.png";
import confidoLogo from "../../assets/img/logo-stickers/confido-logo.png";
import googleLogo from "../../assets/img/logo-stickers/google-logo.png";
import crabSticker from "../../assets/img/logo-stickers/crab.png";
import "./About.css";

const About = () => {
  useScrollReset();
  const [isHoveringSticker, setIsHoveringSticker] = useState(false);
  const howTitleRef = useRef(null);
  const whereTitleRef = useRef(null);
  const enjoyTitleRef = useRef(null);
  const howText1Ref = useRef(null);
  const howText2Ref = useRef(null);
  const howText3Ref = useRef(null);
  const enjoyDescRef = useRef(null);
  const enjoyImagesRef = useRef(null);
  useRiseUpOnScroll(howTitleRef, { triggerOnMount: true });
  useRiseUpOnScroll(whereTitleRef);
  useRiseUpOnScroll(enjoyTitleRef);
  useRiseUpOnScroll(howText1Ref, { triggerOnMount: true, delay: 0.25 });
  useRiseUpOnScroll(howText2Ref, { triggerOnMount: true, delay: 0.45 });
  useRiseUpOnScroll(howText3Ref, { triggerOnMount: true, delay: 0.65 });
  useRiseUpOnScroll(enjoyDescRef);
  useRiseUpOnScroll(enjoyImagesRef, { delay: 0.5 });

  return (
    <main className="about-sandbox">
      <CursorPill isHovering={isHoveringSticker} text="Peel me!" />
      <section className="about-sandbox-polaroid">
        <PolaroidStack
          photos={[
            { src: a1, alt: "" },
            { src: a2, alt: "" },
            { src: a3, alt: "" },
            { src: a4, alt: "" },
          ]}
        />
      </section>

      {/* How I got here - below polaroid, no animations */}
      <section className="about-sandbox-how-section">
        <div className="about-sandbox-how-inner">
          <div className="about-sandbox-how-text">
            <h2 ref={howTitleRef} className="about-sandbox-how-title">
              <em>How</em> I got here
            </h2>
          </div>

          <div className="about-sandbox-content">
            <div className="about-sandbox-paragraph-wrapper">
              <div
                onMouseEnter={() => setIsHoveringSticker(true)}
                onMouseLeave={() => setIsHoveringSticker(false)}
              >
                <StickerPeel
                  imageSrc={purdueLogo}
                  rotate={-10}
                  width={70}
                  className="about-sandbox-sticker about-sandbox-sticker-purdue"
                />
              </div>
              <div
                onMouseEnter={() => setIsHoveringSticker(true)}
                onMouseLeave={() => setIsHoveringSticker(false)}
              >
                <StickerPeel
                  imageSrc={salesforceLogo}
                  rotate={10}
                  width={80}
                  className="about-sandbox-sticker about-sandbox-sticker-salesforce"
                />
              </div>
              <div ref={howText1Ref} className="about-sandbox-text-wrap">
                <p className="about-sandbox-text">
                  <span className="about-sandbox-subtitle">
                    I didn't start out in the creative space.
                  </span>{" "}
                  I spent eight years in software engineering — studying
                  Computer Science at{" "}
                  <a
                    href="https://www.purdue.edu/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="about-sandbox-link about-sandbox-link-institution"
                  >
                    Purdue University
                  </a>
                  , then building tools like Flow Builder at{" "}
                  <a
                    href="https://www.salesforce.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="about-sandbox-link about-sandbox-link-institution"
                  >
                    Salesforce
                  </a>{" "}
                  and leading accessibility in my team. Somewhere along the way,
                  I began wanting to do more with code than fix bugs and make
                  things run faster.{" "}
                  <span className="about-sandbox-accent">
                    I wanted to design and build experiences that reminded
                    people why they loved using technology in the first place.
                  </span>
                </p>
              </div>
            </div>

            <div className="about-sandbox-paragraph-wrapper">
              <div
                onMouseEnter={() => setIsHoveringSticker(true)}
                onMouseLeave={() => setIsHoveringSticker(false)}
              >
                <StickerPeel
                  imageSrc={nyuLogo}
                  rotate={10}
                  width={70}
                  className="about-sandbox-sticker about-sandbox-sticker-nyu"
                />
              </div>
              <div
                onMouseEnter={() => setIsHoveringSticker(true)}
                onMouseLeave={() => setIsHoveringSticker(false)}
              >
                <StickerPeel
                  imageSrc={confidoLogo}
                  rotate={-15}
                  width={60}
                  className="about-sandbox-sticker about-sandbox-sticker-confido"
                />
              </div>
              <div ref={howText2Ref} className="about-sandbox-text-wrap">
                <p className="about-sandbox-text">
                  That led me to{" "}
                  <a
                    href="https://itp.nyu.edu/itp/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="about-sandbox-link about-sandbox-link-institution"
                  >
                    NYU's Interactive Telecommunications Program
                  </a>{" "}
                  to study Human-Computer Interaction — to explore how design
                  and technology could work together to make technology more
                  accessible and intuitive for everyone.
                </p>
              </div>
            </div>

            <div className="about-sandbox-paragraph-wrapper">
              <div
                onMouseEnter={() => setIsHoveringSticker(true)}
                onMouseLeave={() => setIsHoveringSticker(false)}
              >
                <StickerPeel
                  imageSrc={crabSticker}
                  rotate={-10}
                  width={80}
                  className="about-sandbox-sticker about-sandbox-sticker-crab"
                />
              </div>
              <div
                onMouseEnter={() => setIsHoveringSticker(true)}
                onMouseLeave={() => setIsHoveringSticker(false)}
              >
                <StickerPeel
                  imageSrc={googleLogo}
                  rotate={10}
                  width={56}
                  className="about-sandbox-sticker about-sandbox-sticker-google"
                />
              </div>
              <div ref={howText3Ref} className="about-sandbox-text-wrap">
                <p className="about-sandbox-text">
                  Currently a Creative Technologist at{" "}
                  <span className="about-sandbox-link-institution">
                    Google Creative Lab
                  </span>
                  , I'm designing, tinkering, and being closer to the people on
                  the other side of the screen than ever before. At the end of
                  the day,{" "}
                  <span className="about-sandbox-accent">
                    I just want to create experiences that remain useful, fun,
                    and spark a little childlike wonder and delight in everyone.
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Where I've been — title styled like How I got here, experience timeline below */}
      <section className="about-sandbox-where-section">
        <div className="about-sandbox-where-inner">
          <div className="about-sandbox-how-text">
            <h2
              ref={whereTitleRef}
              className="about-sandbox-how-title about-sandbox-where-title"
            >
              <em>Where</em> I've been
            </h2>
          </div>
          <ExperienceTimeline revealEarlier />
        </div>
      </section>

      {/* What I enjoy — title styled like How/Where, one-liner + image row placeholder */}
      <section className="about-sandbox-enjoy-section">
        <div className="about-sandbox-enjoy-inner">
          <div className="about-sandbox-how-text">
            <h2
              ref={enjoyTitleRef}
              className="about-sandbox-how-title about-sandbox-enjoy-title"
            >
              <em>What</em> I enjoy
            </h2>
          </div>
          <p ref={enjoyDescRef} className="about-sandbox-enjoy-desc">
            When I'm not coding or designing, I spend my time with Boba (my cat
            & my muse), play badminton and boulder, stream video games on
            Twitch, and enjoy discussing design with other designers and
            technologists!
          </p>
          <div ref={enjoyImagesRef} className="about-sandbox-enjoy-images">
            <ExpandingPhotoRow />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default About;
