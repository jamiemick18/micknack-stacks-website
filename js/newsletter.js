// The "Micknack Stacks Subscriber List" email signup, shared by every page.
//
// Any element with data-newsletter gets the form. The form posts to the URL in
// data/newsletter.js. Email services don't allow cross-site reads, so the
// response is opaque: we show the thank-you once the request has gone out.

(function () {
  const config = window.MICKNACK_NEWSLETTER || {};

  // Shared with the welcome popup so there is one place that knows how to
  // subscribe someone, and one place to fix if the email service changes.
  // The response is opaque by design (no-cors), so a request going out
  // without throwing is as much confirmation as the browser can give us.
  window.MICKNACK_SUBSCRIBE = async function subscribe(email, fieldName) {
    if (!config.action) throw new Error("not_configured");
    const body = new FormData();
    body.append(fieldName || config.emailField || "email", email);

    // Some providers will not accept a bare email. MailerLite's own embed
    // posts two hidden fields alongside it and rejects the submission
    // without them — and "no-cors" means the browser hides the response, so
    // a rejection here looks exactly like a success to the person typing.
    // config.extra carries whatever the provider's form carries.
    const extra = config.extra || {};
    for (const key of Object.keys(extra)) body.append(key, extra[key]);

    await fetch(config.action, { method: "POST", mode: "no-cors", body });
    try {
      // So the popup never interrupts someone who has already signed up.
      localStorage.setItem("micknack-subscribed", "1");
    } catch (err) {
      /* blocked storage only means the popup may ask again */
    }
  };

  window.MICKNACK_EMAIL_OK = (email) => /^[^@s]+@[^@s]+.[^@s]+$/.test(email);
  const local = ["localhost", "127.0.0.1", "[::1]", ""].includes(location.hostname);
  if (!config.action && !local) return;

  // A small nav link that jumps down to the footer form. It sits with the
  // other browse links: Contact has moved to the footer, so it can no longer
  // be the thing this is hung off.
  //
  // "Join our email list", Jamie's wording: plainer than "Drop alerts" and it
  // says the one thing a visitor actually wants to know before clicking —
  // that this is email, not another part of the shop.
  //
  // The 5% is named here and in the footer and popup copy. The CODE itself is
  // not: it is only ever in the welcome email. So the offer is advertised and
  // the code still has to be given, which is the way Jamie runs them.
  const browseLinks = document.querySelector(".nav-main");
  if (browseLinks && document.querySelector("[data-newsletter]")) {
    const link = document.createElement("a");
    link.href = "#newsletter";
    // On a phone the full wording takes a header row to itself, and the
    // header is sticky, so that row is gone from every screenful all
    // visit. The short label still names the offer, which is the part
    // that earns the tap.
    link.textContent = window.matchMedia("(max-width: 700px)").matches
      ? "Get 5% off"
      : "Join our email list — 5% off";
    browseLinks.appendChild(link);
  }

  document.querySelectorAll("[data-newsletter]").forEach((host) => {
    host.id = "newsletter";
    host.className = "newsletter";
    host.innerHTML = `
      <h2>Join the Micknack Stacks Subscriber List&nbsp;<span aria-hidden="true">✨</span></h2>
      <p class="newsletter-pitch"><strong>5% off your first order</strong> when you join — plus new drops,
         tiny treasures and first word when something lands.</p>
      <form class="newsletter-form" novalidate>
        <input type="email" name="${config.emailField || "email"}" placeholder="your@email.com" aria-label="Email address" autocomplete="email" required />
        <button type="submit" class="btn btn-primary">Let me in</button>
      </form>
      <p class="newsletter-fine">Your code arrives in the welcome email. Unsubscribe anytime.</p>
      <p class="newsletter-msg" role="status" hidden></p>`;

    const form = host.querySelector("form");
    const input = form.querySelector("input");
    const message = host.querySelector(".newsletter-msg");

    const show = (text, isError) => {
      message.textContent = text;
      message.classList.toggle("is-error", Boolean(isError));
      message.hidden = false;
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = input.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        show("Please enter a valid email address.", true);
        return;
      }
      if (!config.action) {
        show("Signup isn't connected yet. Add the form URL in data/newsletter.js.", true);
        return;
      }
      const button = form.querySelector("button");
      button.disabled = true;
      try {
        await window.MICKNACK_SUBSCRIBE(email, input.name);
        form.hidden = true;
        host.querySelector(".newsletter-fine").hidden = true;
        show("You're on the list. Check your inbox to confirm.");
      } catch (err) {
        button.disabled = false;
        show("Something went wrong. Please try again in a moment.", true);
      }
    });
  });
})();
