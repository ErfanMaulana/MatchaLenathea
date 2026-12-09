"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { Icon } from "@/components/Icons";

const outlets = [
  {
    name: "Senopati",
    type: "FLAGSHIP CAFÉ",
    area: "Senopati, Jakarta Selatan",
    detail: "A slow-down spot for whisked-to-order matcha and a little something sweet.",
    map:
      "https://www.google.com/maps/search/?api=1&query=Senopati+Jakarta+Indonesia",
  },
  {
    name: "Kota Kasablanka",
    type: "GRAB & GO KIOSK",
    area: "Kota Kasablanka, Jakarta Selatan",
    detail: "Your matcha pit stop for busy days, quick pick-ups, and little treats.",
    map:
      "https://www.google.com/maps/search/?api=1&query=Kota+Kasablanka+Jakarta",
  },
];

function whatsappUrl(message: string) {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
  return `https://wa.me${number ? `/${number}` : "/"}?text=${encodeURIComponent(message)}`;
}

export function OutletsAndCatering() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const date = String(formData.get("date") ?? "");
    const guests = String(formData.get("guests") ?? "").trim();
    const details = String(formData.get("details") ?? "").trim();
    const message = `Hi Matcha Lenathea! I'd love to bring your Matcha Bar to an event.\n\nName: ${name}\nEmail: ${email}\nEvent date: ${date}\nGuest count: ${guests}\nEvent details: ${details}`;
    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
    setSubmitted(true);
  }

  return (
    <>
      <section className="outlets-section section-wrap" id="outlets">
        <div className="section-heading outlet-heading">
          <div>
            <span className="eyebrow">Visit us / Jakarta</span>
            <h2>See you in Jakarta.</h2>
          </div>
        </div>
        <div className="outlet-grid">
          {outlets.map((outlet, index) => (
            <article className={`outlet-card outlet-card-${index + 1}`} key={outlet.name}>
              <span className="outlet-kicker">Jakarta / 0{index + 1}</span>
              <h3>{outlet.name}</h3>
              <p>{outlet.area}</p>
              <span className="outlet-hours">Open daily 08:00 - 22:00</span>
              <a
                className="outlet-directions"
                href={outlet.map}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get directions <Icon name="arrow" width={13} height={13} />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="catering-section section-wrap" id="matcha-bar">
        <div className="catering-card">
          <div className="catering-art" aria-hidden="true">
            <Image
              src="/Live matcha bar photography.png"
              alt=""
              fill
              sizes="(max-width: 760px) 100vw, 50vw"
            />
          </div>
          <div className="catering-copy">
            <span className="eyebrow">Matcha Bar / Events</span>
            <h2>Bring the matcha bar.</h2>
            <p>
              A live, hand-whisked matcha bar for gatherings in Jakarta. Tell us
              what you&apos;re planning and we&apos;ll help you shape the menu.
            </p>
          </div>
          <form className="catering-form" onSubmit={handleSubmit}>
            <div className="form-heading">
              <h3>Tell us about your event</h3>
            </div>
            <div className="event-form-grid">
              <label>
                Name
                <input name="name" type="text" placeholder="Your name" required />
              </label>
              <label>
                Email
                <input name="email" type="email" placeholder="you@example.com" required />
              </label>
              <label>
                Event date
                <input name="date" type="date" required />
              </label>
              <label>
                Guest count
                <input name="guests" type="number" min="1" placeholder="e.g. 50" required />
              </label>
            </div>
            <label>
              Event details
              <textarea
                name="details"
                placeholder="Share the location and occasion."
                rows={3}
                required
              />
            </label>
            <button className="button button-green catering-submit" type="submit">
              {submitted ? "Send another enquiry" : "Send inquiry"}
              <Icon name="arrow" width={16} height={16} />
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
