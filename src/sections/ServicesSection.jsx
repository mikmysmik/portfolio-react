import React from "react";
import { emitUIEvent } from "../three/uiEvents.js";

const services = [
  { label: "Visage & Makeup", className: "label-brush" },
  { label: "Hair & Styling", className: "label-scissors" },
  { label: "Nail Care & Art", className: "label-polish" },
];

function notifyObjectHover(object, active) {
  emitUIEvent("service-object-hover", { object, active });
}

export default function ServicesSection({ sectionRef }) {
  return (
    <section id="ribbon-1" ref={sectionRef}>
      <h2 className="services-title">Our Services</h2>
      {services.map((service) => (
        <a
          className={`object-label ${service.className}`}
          href="coming-soon.html#ribbon-1"
          key={service.className}
          onMouseEnter={() => notifyObjectHover(service.className, true)}
          onMouseLeave={() => notifyObjectHover(service.className, false)}
          onFocus={() => notifyObjectHover(service.className, true)}
          onBlur={() => notifyObjectHover(service.className, false)}
        >
          {service.label}
        </a>
      ))}
    </section>
  );
}
