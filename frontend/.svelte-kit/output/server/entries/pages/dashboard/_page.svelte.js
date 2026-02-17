import { h as head, e as escape_html, s as store_get, b as ensure_array_like, a as attr, u as unsubscribe_stores } from "../../../chunks/index2.js";
import "@sveltejs/kit/internal";
import "../../../chunks/exports.js";
import "../../../chunks/utils.js";
import "@sveltejs/kit/internal/server";
import "../../../chunks/root.js";
import "../../../chunks/state.svelte.js";
import { w as writable } from "../../../chunks/index.js";
const employees = writable([]);
const loading = writable(false);
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let editingId = null;
    let editName = "";
    let editEmail = "";
    let editRole = "";
    let editSalary = "";
    function formatCurrency(amount) {
      return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
    }
    head("x1i5gj", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Aztec Pay - Dashboard</title>`);
      });
    });
    $$renderer2.push(`<div class="dashboard svelte-x1i5gj"><header class="svelte-x1i5gj"><div class="header-left svelte-x1i5gj"><div class="logo-icon svelte-x1i5gj">A</div> <h1 class="svelte-x1i5gj">Aztec Pay</h1></div> <button class="btn-ghost svelte-x1i5gj">Sign Out</button></header> <main class="svelte-x1i5gj"><div class="section-header svelte-x1i5gj"><div><h2 class="svelte-x1i5gj">Employees</h2> <p class="count svelte-x1i5gj">${escape_html(store_get($$store_subs ??= {}, "$employees", employees).length)} team member${escape_html(store_get($$store_subs ??= {}, "$employees", employees).length !== 1 ? "s" : "")}</p></div> <button class="btn-accent svelte-x1i5gj">${escape_html("+ Add Employee")}</button></div> `);
    {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (store_get($$store_subs ??= {}, "$loading", loading)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="empty svelte-x1i5gj"><p class="svelte-x1i5gj">Loading...</p></div>`);
    } else if (store_get($$store_subs ??= {}, "$employees", employees).length === 0) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<div class="empty svelte-x1i5gj"><p class="svelte-x1i5gj">No employees yet</p> <p class="empty-sub svelte-x1i5gj">Add your first team member to get started</p></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<div class="table-wrap svelte-x1i5gj"><table class="svelte-x1i5gj"><thead><tr><th class="svelte-x1i5gj">Name</th><th class="svelte-x1i5gj">Email</th><th class="svelte-x1i5gj">Role</th><th class="svelte-x1i5gj">Monthly Salary</th><th class="svelte-x1i5gj">Added</th><th class="svelte-x1i5gj"></th></tr></thead><tbody><!--[-->`);
      const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$employees", employees));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let emp = each_array[$$index];
        if (editingId === emp.id) {
          $$renderer2.push("<!--[-->");
          $$renderer2.push(`<tr class="editing-row svelte-x1i5gj"><td class="svelte-x1i5gj"><input class="edit-input svelte-x1i5gj"${attr("value", editName)}/></td><td class="svelte-x1i5gj"><input class="edit-input svelte-x1i5gj" type="email"${attr("value", editEmail)}/></td><td class="svelte-x1i5gj"><input class="edit-input svelte-x1i5gj"${attr("value", editRole)}/></td><td class="svelte-x1i5gj"><input class="edit-input svelte-x1i5gj" type="number" min="0" step="0.01"${attr("value", editSalary)}/></td><td class="date-cell svelte-x1i5gj">${escape_html(new Date(emp.added_at).toLocaleDateString())}</td><td class="actions-cell svelte-x1i5gj"><button class="btn-save svelte-x1i5gj">Save</button> <button class="btn-cancel svelte-x1i5gj">Cancel</button></td></tr>`);
        } else {
          $$renderer2.push("<!--[!-->");
          $$renderer2.push(`<tr class="svelte-x1i5gj"><td class="name-cell svelte-x1i5gj">${escape_html(emp.name)}</td><td class="svelte-x1i5gj">${escape_html(emp.email)}</td><td class="svelte-x1i5gj"><span class="role-badge svelte-x1i5gj">${escape_html(emp.role)}</span></td><td class="salary-cell svelte-x1i5gj">${escape_html(formatCurrency(emp.monthly_salary))}</td><td class="date-cell svelte-x1i5gj">${escape_html(new Date(emp.added_at).toLocaleDateString())}</td><td class="actions-cell svelte-x1i5gj"><button class="btn-edit svelte-x1i5gj">Edit</button> <button class="btn-remove svelte-x1i5gj">Remove</button></td></tr>`);
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]--></tbody><tfoot class="svelte-x1i5gj"><tr class="svelte-x1i5gj"><td colspan="3" class="total-label svelte-x1i5gj">Monthly Payroll Total</td><td class="total-amount svelte-x1i5gj">${escape_html(formatCurrency(store_get($$store_subs ??= {}, "$employees", employees).reduce((sum, e) => sum + e.monthly_salary, 0)))}</td><td colspan="2" class="svelte-x1i5gj"></td></tr></tfoot></table></div>`);
    }
    $$renderer2.push(`<!--]--></main></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
export {
  _page as default
};
