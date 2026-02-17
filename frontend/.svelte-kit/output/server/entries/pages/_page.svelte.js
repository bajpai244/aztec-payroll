import { h as head, a as attr } from "../../chunks/index2.js";
import "@sveltejs/kit/internal";
import "../../chunks/exports.js";
import "../../chunks/utils.js";
import "@sveltejs/kit/internal/server";
import "../../chunks/root.js";
import "../../chunks/state.svelte.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let email = "";
    let password = "";
    let remember = false;
    head("1uha8ag", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Aztec Pay - Login</title>`);
      });
    });
    $$renderer2.push(`<div class="login-page svelte-1uha8ag"><div class="login-card svelte-1uha8ag"><div class="logo svelte-1uha8ag"><div class="logo-icon svelte-1uha8ag">A</div> <h1 class="svelte-1uha8ag">Aztec Pay</h1> <p class="subtitle svelte-1uha8ag">Privacy-focused payroll</p></div> <form><div class="field svelte-1uha8ag"><label for="email" class="svelte-1uha8ag">Email</label> <input id="email" type="email" placeholder="admin@aztecpay.com"${attr("value", email)}/></div> <div class="field svelte-1uha8ag"><label for="password" class="svelte-1uha8ag">Password</label> <input id="password" type="password" placeholder="Enter password"${attr("value", password)}/></div> <label class="remember svelte-1uha8ag"><input type="checkbox"${attr("checked", remember, true)} class="svelte-1uha8ag"/> Keep me signed in</label> `);
    {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--> <button type="submit" class="btn-primary svelte-1uha8ag">Sign In</button></form></div></div>`);
  });
}
export {
  _page as default
};
