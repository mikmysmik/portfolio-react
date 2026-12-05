import React, { useCallback, useEffect, useRef, useState } from "react";

const workers = [
  {
    name: "Emma Miller",
    role: "Nail Artist",
    description: "Experience: 5 years",
    image: "/images/photo3.png",
    alt: "Emma Miller",
  },
  {
    name: "Oliver Smith",
    role: "Barber / Hair Stylist",
    description: "Specializes in modern haircuts and beard styling.",
    image: "/images/photo4.png",
    alt: "Oliver Smith",
  },
  {
    name: "Sophia Brown",
    role: "Makeup Artist",
    description: "Creates professional makeup for events and photoshoots.",
    image: "/images/photo5.png",
    alt: "Sophia Brown",
  },
  {
    name: "Chloe Davis",
    role: "Hair Stylist",
    description: "Specializes in professional hair drying, styling, and hair care treatments.",
    image: "/images/photo6.png",
    alt: "Chloe Davis",
  },
];

export default function TeamSection() {
  const trackRef = useRef(null);
  const windowRef = useRef(null);
  const [position, setPosition] = useState(0);
  const [maxPosition, setMaxPosition] = useState(0);
  const [step, setStep] = useState(0);

  const measureCarousel = useCallback(() => {
    const track = trackRef.current;
    const carouselWindow = windowRef.current;
    const firstCard = track?.querySelector(".worker-card");

    if (!track || !carouselWindow || !firstCard) {
      setMaxPosition(0);
      setPosition(0);
      setStep(0);
      return;
    }

    const trackStyles = window.getComputedStyle(track);
    const gap = parseFloat(trackStyles.columnGap || trackStyles.gap) || 0;
    const cardWidth = firstCard.getBoundingClientRect().width;
    const nextStep = cardWidth + gap;
    const visibleCards = nextStep > 0
      ? Math.max(1, Math.floor((carouselWindow.clientWidth + gap) / nextStep))
      : 1;
    const nextMaxPosition = Math.max(0, workers.length - visibleCards);

    setStep(nextStep);
    setMaxPosition(nextMaxPosition);
    setPosition((current) => Math.min(current, nextMaxPosition));
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const carouselWindow = windowRef.current;
    if (!track || !carouselWindow) return undefined;

    measureCarousel();

    // Observe the actual carousel dimensions, including changes caused by
    // layout/content rather than only changes to the browser window size.
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measureCarousel);
      observer.observe(carouselWindow);
      observer.observe(track);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", measureCarousel);
    return () => window.removeEventListener("resize", measureCarousel);
  }, [measureCarousel]);

  return (
    <section id="ribbon-2">
      <h2 className="workers-title">Our Team</h2>
      <div className="workers-carousel">
        <button
          className="carousel-btn prev"
          type="button"
          aria-label="Previous team members"
          disabled={position === 0}
          onClick={() => setPosition((current) => Math.max(0, current - 1))}
        >←</button>
        <div className="workers-window" ref={windowRef}>
          <div
            className="workers-track"
            ref={trackRef}
            style={{ transform: `translateX(-${position * step}px)` }}
          >
            {workers.map((worker) => (
              <div className="worker-card" key={worker.name}>
                <div className="worker-photo">
                  <img src={worker.image} alt={worker.alt} />
                </div>
                <h2>{worker.name}</h2>
                <h3>{worker.role}</h3>
                <p>{worker.description}</p>
                <a href="coming-soon.html#ribbon-2" className="portfolio-link">View Portfolio</a>
              </div>
            ))}
          </div>
        </div>
        <button
          className="carousel-btn next"
          type="button"
          aria-label="Next team members"
          disabled={position >= maxPosition}
          onClick={() => setPosition((current) => Math.min(maxPosition, current + 1))}
        >→</button>
      </div>
    </section>
  );
}
