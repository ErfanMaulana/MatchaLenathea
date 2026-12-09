"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { MenuItem } from "@/data/menu";
import type { MilkChoice, SugarChoice } from "@/types";
import { Icon } from "@/components/Icons";
import { formatPrice } from "@/lib/order";

const sugarOptions: { value: SugarChoice; label: string }[] = [
  { value: "0", label: "No sugar" },
  { value: "50", label: "Less sugar" },
  { value: "100", label: "Regular" },
];

export function OrderDrawer({
  item,
  onClose,
  onAdd,
}: {
  item: MenuItem | null;
  onClose: () => void;
  onAdd: (
    item: MenuItem,
    quantity: number,
    milk: MilkChoice,
    sugar: SugarChoice,
  ) => void;
}) {
  const [milk, setMilk] = useState<MilkChoice>("fresh");
  const [sugar, setSugar] = useState<SugarChoice>("100");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!item) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [item, onClose]);

  if (!item) return null;

  const unitPrice =
    item.price + (item.category === "drink" && milk === "oat" ? 10000 : 0);

  return (
    <div className="drawer-backdrop" onMouseDown={onClose}>
      <aside
        className="order-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="drawer-visual" aria-hidden="true">
          <Image
            src={item.image}
            alt=""
            fill
            sizes="(max-width: 760px) 100vw, 65vw"
          />
        </div>
        <div className="drawer-panel">
          <header className="drawer-header">
            <span className="drawer-kicker">Matcha Lenathea / Order</span>
            <button className="icon-button" onClick={onClose} aria-label="Close order">
              <Icon name="x" width={20} height={20} />
            </button>
          </header>

          <div className="drawer-content">
            <span className="drawer-kicker">Make it yours</span>
            <h2 id="order-title">{item.name}</h2>

            {item.category === "drink" && (
              <>
                <fieldset className="customization-group">
                  <legend>Milk</legend>
                  <div className="choice-grid choice-grid-milk">
                    <button
                      type="button"
                      className={milk === "fresh" ? "choice-button selected" : "choice-button"}
                      aria-pressed={milk === "fresh"}
                      onClick={() => setMilk("fresh")}
                    >
                      Dairy milk <small>Included</small>
                    </button>
                    <button
                      type="button"
                      className={milk === "oat" ? "choice-button selected" : "choice-button"}
                      aria-pressed={milk === "oat"}
                      onClick={() => setMilk("oat")}
                    >
                      Oatside oat milk <small>+Rp10.000</small>
                    </button>
                  </div>
                </fieldset>

                <fieldset className="customization-group">
                  <legend>Sugar level</legend>
                  <div className="choice-grid choice-grid-sugar">
                    {sugarOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={
                          sugar === option.value
                            ? "choice-button selected"
                            : "choice-button"
                        }
                        aria-pressed={sugar === option.value}
                        onClick={() => setSugar(option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </>
            )}

            <div className="drawer-purchase-row">
              <div className="drawer-quantity" aria-label="Quantity">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                >
                  <Icon name="minus" width={15} height={15} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((current) => current + 1)}
                >
                  <Icon name="plus" width={15} height={15} />
                </button>
              </div>
              <div className="drawer-subtotal">
                <span>Item subtotal</span>
                <strong>{formatPrice(unitPrice * quantity)}</strong>
              </div>
            </div>

            <button
              className="button button-green drawer-add-button"
              onClick={() => onAdd(item, quantity, milk, sugar)}
            >
              <Icon name="plus" width={16} height={16} />
              Add to cart
            </button>
            <p className="drawer-price-note">All prices in Indonesian Rupiah.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
