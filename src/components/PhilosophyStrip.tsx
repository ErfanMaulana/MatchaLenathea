import { Icon } from "@/components/Icons";

export function PhilosophyStrip() {
  return (
    <section className="philosophy-section" id="our-matcha">
      <div className="philosophy-inner">
        <div className="philosophy-mark" aria-hidden="true">
          <Icon name="leaf" width={34} height={34} />
        </div>
        <div className="philosophy-intro">
          <span className="eyebrow eyebrow-light">The Lenathea way</span>
          <h2>Whisked with care.<br />Never rushed.</h2>
        </div>
        <div className="philosophy-copy">
          From the first whisk to the last sip, we make room for the little
          things: vibrant tea, thoughtful ingredients, and a moment to yourself.
        </div>
      </div>
    </section>
  );
}
