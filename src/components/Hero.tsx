import Image from "next/image";
import { Icon } from "@/components/Icons";

export function Hero({
  onSelectStrawberry,
  disabled = false,
}: {
  onSelectStrawberry: () => void;
  disabled?: boolean;
}) {
  return (
    <section className="hero-section section-wrap">
      <div className="hero-copy">
        <span className="hero-favorite">House favourite</span>
        <h1>
          Matcha for
          <br />
          your day.
        </h1>
        <p className="hero-description">
          Slow down with ceremonial matcha, hand-whisked in Jakarta. Start with
          our strawberry matcha: bright berries, cold milk and a fresh green finish.
        </p>
        <div className="hero-actions">
          <button className="button button-green hero-quick-add" onClick={onSelectStrawberry} disabled={disabled}>
            <Icon name="plus" width={16} height={16} />
            Quick-add Strawberry Matcha
          </button>
          <a className="hero-price" href="#our-menu">Rp45K</a>
        </div>
      </div>

      <div className="hero-visual">
        <div className="hero-art-blob" aria-hidden="true" />
        <div className="hero-product-image">
          <Image
            src="/menu/Iced Strawberry Matcha Latte.png"
            alt="Iced strawberry matcha latte"
            fill
            priority
            sizes="(max-width: 760px) 100vw, 50vw"
          />
        </div>
        <span className="hero-image-label">01 / Strawberry matcha</span>
      </div>
    </section>
  );
}
