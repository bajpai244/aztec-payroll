import { h as head, e as escape_html, s as store_get, b as ensure_array_like, c as attr_class, d as stringify, u as unsubscribe_stores } from "../../../chunks/index2.js";
import "@sveltejs/kit/internal";
import "../../../chunks/exports.js";
import "../../../chunks/utils.js";
import "clsx";
import "@sveltejs/kit/internal/server";
import "../../../chunks/root.js";
import "../../../chunks/state.svelte.js";
import { u as user, i as invoices, a as invoiceLoading } from "../../../chunks/invoices.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    function formatCurrency(amt) {
      return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amt);
    }
    head("8l8a07", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Aztec Pay - Portal</title>`);
      });
    });
    $$renderer2.push(`<div class="portal svelte-8l8a07"><header class="svelte-8l8a07"><div class="header-left svelte-8l8a07"><div class="logo-icon svelte-8l8a07">A</div> <h1 class="svelte-8l8a07">Aztec Pay</h1></div> <div class="header-right svelte-8l8a07"><span class="user-name svelte-8l8a07">${escape_html(store_get($$store_subs ??= {}, "$user", user)?.name)}</span> <button class="btn-ghost svelte-8l8a07">Sign Out</button></div></header> <main class="svelte-8l8a07"><div class="section-header svelte-8l8a07"><div><h2 class="svelte-8l8a07">My Invoices</h2> <p class="count svelte-8l8a07">${escape_html(store_get($$store_subs ??= {}, "$invoices", invoices).length)} invoice${escape_html(store_get($$store_subs ??= {}, "$invoices", invoices).length !== 1 ? "s" : "")}</p></div> <button class="btn-accent svelte-8l8a07">${escape_html("+ New Invoice")}</button></div> `);
    {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (store_get($$store_subs ??= {}, "$invoiceLoading", invoiceLoading)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="empty svelte-8l8a07"><p class="svelte-8l8a07">Loading...</p></div>`);
    } else if (store_get($$store_subs ??= {}, "$invoices", invoices).length === 0) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<div class="empty svelte-8l8a07"><p class="svelte-8l8a07">No invoices yet</p> <p class="empty-sub svelte-8l8a07">Submit your first invoice to get started</p></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<div class="table-wrap svelte-8l8a07"><table class="svelte-8l8a07"><thead><tr><th class="svelte-8l8a07">Description</th><th class="svelte-8l8a07">Amount</th><th class="svelte-8l8a07">Date</th><th class="svelte-8l8a07">Status</th><th class="svelte-8l8a07">Submitted</th></tr></thead><tbody><!--[-->`);
      const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$invoices", invoices));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let inv = each_array[$$index];
        $$renderer2.push(`<tr class="svelte-8l8a07"><td class="svelte-8l8a07">${escape_html(inv.description)}</td><td class="amount-cell svelte-8l8a07">${escape_html(formatCurrency(inv.amount))}</td><td class="date-cell svelte-8l8a07">${escape_html(inv.date)}</td><td class="svelte-8l8a07"><span${attr_class(`status-badge status-${stringify(inv.status)}`, "svelte-8l8a07")}>${escape_html(inv.status)}</span></td><td class="date-cell svelte-8l8a07">${escape_html(new Date(inv.created_at).toLocaleDateString())}</td></tr>`);
      }
      $$renderer2.push(`<!--]--></tbody></table></div>`);
    }
    $$renderer2.push(`<!--]--></main></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
export {
  _page as default
};
