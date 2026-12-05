import React, { useEffect, useRef, useState } from "react";

export default function Header({ onOpenAuth }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const headerRef = useRef(null);
  const burgerRef = useRef(null);
  const mobileMenuRef = useRef(null);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const handlePointerDown = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsMenuOpen(false);
        burgerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const firstLink = mobileMenuRef.current?.querySelector("a[href]");
    firstLink?.focus();
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <div ref={headerRef} className="header-react-wrapper">
      <header className="site-header">
        <button
          ref={burgerRef}
          className="burger-btn"
          id="burgerBtn"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobileMenu"
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <a href="#hero" className="logo" onClick={closeMenu}>
          Mikmys
        </a>

        <nav className="site-nav" aria-label="Main navigation">
          <a href="#ribbon-1">About Us</a>
          <a href="#ribbon-2">Our Team</a>
          <a href="#ribbon-3">Contacts</a>
          <a href="personal-account.html">Personal Account</a>
        </nav>

        <div className="auth-buttons">
          <a href="#login" className="auth-btn login" id="loginBtn" onClick={(event) => { event.preventDefault(); onOpenAuth?.("login", event.currentTarget); }}>Log In</a>
          <a href="#signin" className="auth-btn signin" id="signinBtn" onClick={(event) => { event.preventDefault(); onOpenAuth?.("signup", event.currentTarget); }}>Sign Up</a>
        </div>
      </header>

      <nav
        ref={mobileMenuRef}
        className={`mobile-nav-menu${isMenuOpen ? " active" : ""}`}
        id="mobileMenu"
        aria-label="Mobile navigation"
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen}
      >
        <a href="#ribbon-1" onClick={closeMenu}>About Us</a>
        <a href="#ribbon-2" onClick={closeMenu}>Our Team</a>
        <a href="#ribbon-3" onClick={closeMenu}>Contacts</a>
        <a href="personal-account.html" onClick={closeMenu}>Personal Account</a>
      </nav>
    </div>
  );
}
