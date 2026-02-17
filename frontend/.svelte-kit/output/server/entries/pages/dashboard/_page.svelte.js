import { h as head, e as escape_html, s as store_get, b as ensure_array_like, c as attr_class, d as stringify, u as unsubscribe_stores } from "../../../chunks/index2.js";
import "@sveltejs/kit/internal";
import "../../../chunks/exports.js";
import "../../../chunks/utils.js";
import "clsx";
import "@sveltejs/kit/internal/server";
import "../../../chunks/root.js";
import "../../../chunks/state.svelte.js";
import { i as invoices, u as user, a as invoiceLoading } from "../../../chunks/invoices.js";
import { w as writable } from "../../../chunks/index.js";
const employees = writable([]);
const loading = writable(false);
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    function formatCurrency(amount) {
      return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
    }
    head("x1i5gj", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Aztec Pay - Dashboard</title>`);
      });
    });
    $$renderer2.push(`<div class="dashboard svelte-x1i5gj"><header class="svelte-x1i5gj"><div class="header-left svelte-x1i5gj"><div class="logo-icon svelte-x1i5gj">A</div> <h1 class="svelte-x1i5gj">Aztec Pay</h1></div> <div class="header-right svelte-x1i5gj"><span class="user-name svelte-x1i5gj">${escape_html(store_get($$store_subs ??= {}, "$user", user)?.name)}</span> <button class="btn-ghost svelte-x1i5gj">Sign Out</button></div></header> <main class="svelte-x1i5gj"><section class="svelte-x1i5gj"><div class="section-header svelte-x1i5gj"><div><h2 class="svelte-x1i5gj">Team Members</h2> <p class="count svelte-x1i5gj">${escape_html(store_get($$store_subs ??= {}, "$employees", employees).length)} employee${escape_html(store_get($$store_subs ??= {}, "$employees", employees).length !== 1 ? "s" : "")}</p></div></div> `);
    if (store_get($$store_subs ??= {}, "$loading", loading)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="empty svelte-x1i5gj"><p class="svelte-x1i5gj">Loading...</p></div>`);
    } else if (store_get($$store_subs ??= {}, "$employees", employees).length === 0) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<div class="empty svelte-x1i5gj"><p class="svelte-x1i5gj">No employees yet</p></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<div class="table-wrap svelte-x1i5gj"><table class="svelte-x1i5gj"><thead><tr><th class="svelte-x1i5gj">Name</th><th class="svelte-x1i5gj">Email</th></tr></thead><tbody><!--[-->`);
      const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$employees", employees));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let emp = each_array[$$index];
        $$renderer2.push(`<tr class="svelte-x1i5gj"><td class="name-cell svelte-x1i5gj">${escape_html(emp.name)}</td><td class="svelte-x1i5gj">${escape_html(emp.email)}</td></tr>`);
      }
      $$renderer2.push(`<!--]--></tbody></table></div>`);
    }
    $$renderer2.push(`<!--]--></section> <section class="svelte-x1i5gj"><div class="section-header svelte-x1i5gj"><div><h2 class="svelte-x1i5gj">Invoices</h2> <p class="count svelte-x1i5gj">${escape_html(store_get($$store_subs ??= {}, "$invoices", invoices).length)} invoice${escape_html(store_get($$store_subs ??= {}, "$invoices", invoices).length !== 1 ? "s" : "")}</p></div></div> `);
    if (store_get($$store_subs ??= {}, "$invoiceLoading", invoiceLoading)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="empty svelte-x1i5gj"><p class="svelte-x1i5gj">Loading...</p></div>`);
    } else if (store_get($$store_subs ??= {}, "$invoices", invoices).length === 0) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<div class="empty svelte-x1i5gj"><p class="svelte-x1i5gj">No invoices submitted yet</p></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<div class="table-wrap svelte-x1i5gj"><table class="svelte-x1i5gj"><thead><tr><th class="svelte-x1i5gj">Employee</th><th class="svelte-x1i5gj">Description</th><th class="svelte-x1i5gj">Amount</th><th class="svelte-x1i5gj">Date</th><th class="svelte-x1i5gj">Status</th><th class="svelte-x1i5gj"></th></tr></thead><tbody><!--[-->`);
      const each_array_1 = ensure_array_like(store_get($$store_subs ??= {}, "$invoices", invoices));
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let inv = each_array_1[$$index_1];
        $$renderer2.push(`<tr class="svelte-x1i5gj"><td class="name-cell svelte-x1i5gj">${escape_html(inv.employee_name ?? "—")}</td><td class="svelte-x1i5gj">${escape_html(inv.description)}</td><td class="amount-cell svelte-x1i5gj">${escape_html(formatCurrency(inv.amount))}</td><td class="date-cell svelte-x1i5gj">${escape_html(inv.date)}</td><td class="svelte-x1i5gj"><span${attr_class(`status-badge status-${stringify(inv.status)}`, "svelte-x1i5gj")}>${escape_html(inv.status)}</span></td><td class="actions-cell svelte-x1i5gj">`);
        if (inv.status === "pending") {
          $$renderer2.push("<!--[-->");
          $$renderer2.push(`<button class="btn-approve svelte-x1i5gj">Approve</button> <button class="btn-reject svelte-x1i5gj">Reject</button>`);
        } else {
          $$renderer2.push("<!--[!-->");
        }
        $$renderer2.push(`<!--]--></td></tr>`);
      }
      $$renderer2.push(`<!--]--></tbody></table></div>`);
    }
    $$renderer2.push(`<!--]--></section></main></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
export {
  _page as default
};
