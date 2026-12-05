import React from "react";

/** Hero headline only. The original class names preserve the existing CSS. */
export default function HeroTitle() {
  return (
    <div className="hero-title-container">
      <div className="hero-title">
        <span className="word-create">Create</span>
        <span className="word-your">your</span>
      </div>
      <div className="hero-title-line2">
        <span className="word-ideal">Ideal</span>
        <span className="word-image">image</span>
      </div>
    </div>
  );
}
