import React from "react";

export default function AboutSection() {
  return (
    <section id="ribbon-3">
      <div id="map-layer">
        <div className="about-map">
          <iframe
            title="Map showing New York"
            src="https://maps.google.com/maps?q=New%20York&z=12&hl=en&output=embed"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        <div className="map-about-card">
          <span className="map-about-label">ABOUT US</span>
          <h2>
            Beauty,<br />
            reimagined.
          </h2>
          <p>
            We create thoughtful beauty experiences
            for people who value individuality,
            creativity and modern style.
          </p>
          <div className="map-about-location">
            <span>BASED IN</span>
            <strong>New York · London · Paris</strong>
          </div>
          <a href="mailto:hello@mikmys.com" className="map-about-button">
            Get in touch →
          </a>
        </div>

        <div className="map-contact-card">
          <span>CONTACT</span>
          <a href="tel:+12125550187">+1 (212) 555-0187</a>
          <a href="mailto:hello@mikmys.com">hello@mikmys.com</a>
        </div>
      </div>
    </section>
  );
}
