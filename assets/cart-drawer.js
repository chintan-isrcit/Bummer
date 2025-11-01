import { DialogComponent } from '@theme/dialog';
import { CartAddEvent } from '@theme/events';

/**
 * A custom element that manages a cart drawer.
 *
 * @extends {DialogComponent}
 */
class CartDrawerComponent extends DialogComponent {
  connectedCallback() {
    super.connectedCallback();
    document.addEventListener(CartAddEvent.eventName, this.#handleCartAdd);
    this.addEventListener("click", function({ target }) {
      if(target.tagName !== "SUMMARY") {
        this.querySelectorAll("details[open]")?.forEach( el => el.removeAttribute("open"))
      };
      
      if (target.tagName === "SUMMARY") {
        this.querySelectorAll("details[open]").forEach(el => {
          if (el !== target.closest("details")) {
            el.removeAttribute("open");
          }
        });
      };


      if (target.hasAttribute('js-option-value')) {
        const details = target.closest("details");
        details.querySelectorAll("[js-option-value]").forEach(el => el.classList.remove("is-selected"));
        target.classList.add("is-selected");
      }
    })

    this.querySelector("[js-drawer-overlay]")?.addEventListener("click", this.close.bind(this))
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener(CartAddEvent.eventName, this.#handleCartAdd);
  }

  #handleCartAdd = () => {
    if (this.hasAttribute('auto-open')) {
      this.showDialog();
    }
  };

  open() {
    this.showDialog();

    /**
     * Close cart drawer when installments CTA is clicked to avoid overlapping dialogs
     */
    customElements.whenDefined('shopify-payment-terms').then(() => {
      const installmentsContent = document.querySelector('shopify-payment-terms')?.shadowRoot;
      const cta = installmentsContent?.querySelector('#shopify-installments-cta');
      cta?.addEventListener('click', this.closeDialog, { once: true });
    });
  }

  close() {
    this.closeDialog();
  }
}

if (!customElements.get('cart-drawer-component')) {
  customElements.define('cart-drawer-component', CartDrawerComponent);
}