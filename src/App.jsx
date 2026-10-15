import React, { useCallback, useRef, useState } from "react";
import Header from "./Header.jsx";
import AuthModal from "./AuthModal.jsx";
import HeroTitle from "./HeroTitle.jsx";
import ServicesSection from "./ServicesSection.jsx";
import TeamSection from "./TeamSection.jsx";
import AboutSection from "./AboutSection.jsx";
import Footer from "./Footer.jsx";
import ThreeScene from "./ThreeScene.jsx";

/** The whole page is composed and mounted by one React root. */
export default function App() {
  const sceneRef = useRef(null);
  const heroRef = useRef(null);
  const servicesRef = useRef(null);
  const authOpenerRef = useRef(null);
  const [authMode, setAuthMode] = useState("login");
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const openAuth = useCallback((mode, opener) => {
    authOpenerRef.current = opener ?? null;
    setAuthMode(mode === "signup" ? "signup" : "login");
    setIsAuthOpen(true);
  }, []);

  const closeAuth = useCallback(() => setIsAuthOpen(false), []);

  return (
    <>
      <div id="scene" ref={sceneRef}>
        <div id="scene-react-root">
          <ThreeScene
            sceneContainerRef={sceneRef}
            heroSectionRef={heroRef}
            servicesSectionRef={servicesRef}
          />
        </div>
      </div>
      <div id="html-layer" aria-hidden="true" />
      <div id="scene-front" aria-hidden="true" />

      <main className="content">
        <section id="hero" ref={heroRef}>
          <Header onOpenAuth={openAuth} />
          <AuthModal isOpen={isAuthOpen} mode={authMode} onModeChange={setAuthMode} onClose={closeAuth} openerRef={authOpenerRef} />
          <HeroTitle />
        </section>
        <ServicesSection sectionRef={servicesRef} />
        <TeamSection />
        <AboutSection />
      </main>

      <Footer />
    </>
  );
}
