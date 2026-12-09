"use client";

import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { useCart } from "@/components/CartProvider";
import { OrderPageLayout } from "@/components/OrderPageLayout";
import { OrderSummary, ContinueShoppingLink } from "@/components/OrderSummary";
import { menuItems } from "@/data/menu";
import { formatPrice, getItemUnitPrice } from "@/lib/order";

function CartContent() {
  const {
    cart,
    itemCount,
    setItemQuantity,
    removeItem,
  } = useCart();

  return (
    <OrderPageLayout step="Cart" cartCount={itemCount}>
      <div className="order-page-intro">
        <Link className="back-link" href="/#our-menu">
          <Icon name="arrow" width={14} height={14} />
          Back to menu
        </Link>
        <span className="order-kicker">Matcha Lenathea / Order</span>
        <h1>Your cart</h1>
        <p>Review your items and drink customizations.</p>
      </div>

      <div className="cart-columns">
        <section className="cart-items-panel">
          <div className="panel-title-row">
            <h2>Items</h2>
            <strong>{itemCount} {itemCount === 1 ? "item" : "items"}</strong>
          </div>
          {cart.length === 0 ? (
            <div className="cart-empty">
              <Icon name="leaf" width={46} height={46} />
              <h3>Your cart is empty</h3>
              <p>Find your matcha and make it yours.</p>
            </div>
          ) : (
            <div className="cart-line-list">
              {cart.map((line) => {
                const item = menuItems.find((menuItem) => menuItem.id === line.menuId);
                if (!item) return null;
                const sugarLabel =
                  line.sugar === "0" ? "No sugar" : line.sugar === "50" ? "Less sugar" : "Regular";
                return (
                  <article className="cart-line" key={line.id}>
                    <div className="cart-line-image">
                      <Image src={item.image} alt={item.name} fill sizes="100px" />
                    </div>
                    <div className="cart-line-content">
                      <span className="cart-line-kicker">{item.number} / MATCHA</span>
                      <div className="cart-line-heading">
                        <h3>{item.name}</h3>
                        <button
                          className="remove-line-button"
                          onClick={() => removeItem(line.id)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Icon name="x" width={16} height={16} />
                        </button>
                      </div>
                      {item.category === "drink" && (
                        <p className="cart-line-options">
                          {line.milk === "oat" ? "Oatside oat milk" : "Dairy milk"}
                          <span>{sugarLabel}</span>
                        </p>
                      )}
                      <div className="cart-line-bottom">
                        <div className="cart-quantity">
                          <button
                            onClick={() => setItemQuantity(line.id, line.quantity - 1)}
                            aria-label={`Decrease ${item.name} quantity`}
                          >
                            <Icon name="minus" width={14} height={14} />
                          </button>
                          <span>{line.quantity}</span>
                          <button
                            onClick={() => setItemQuantity(line.id, line.quantity + 1)}
                            aria-label={`Increase ${item.name} quantity`}
                          >
                            <Icon name="plus" width={14} height={14} />
                          </button>
                        </div>
                        <strong>{formatPrice(getItemUnitPrice(line) * line.quantity)}</strong>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <OrderSummary cart={cart}>
          {cart.length === 0 ? (
            <ContinueShoppingLink />
          ) : (
            <Link className="button button-green summary-action" href="/checkout">
              Continue to checkout
            </Link>
          )}
        </OrderSummary>
      </div>
    </OrderPageLayout>
  );
}

export default function CartPage() {
  return <CartContent />;
}
