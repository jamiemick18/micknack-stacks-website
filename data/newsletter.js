// ============================================================================
// NEWSLETTER — where the "Micknack Stacks Subscriber List" signup sends emails.
// ============================================================================
//
// The shop's own form posts straight to the email service. Nothing about the
// service's own form is used: the look, the wording and the success message
// are all the shop's, and this file is only the address to post to.
//
//   action      the form "action" URL from the service's embed code
//   emailField  what the service calls its email input
//   extra       any other fields the service's own form sends. MailerLite
//               posts two hidden ones and rejects a submission without
//               them. Copy them from the embed code exactly.
//
// The post is made with mode: "no-cors", so the browser will not let the page
// read the reply. A rejected submission therefore looks exactly like an
// accepted one to the person who typed their address — which is why `extra`
// matters, and why the only real test is checking the subscriber actually
// appeared in the service afterwards.
//
// Until `action` is filled in, the signup form stays hidden on the live site
// (it still shows when you open the site locally, so you can see it).
//
// Currently: MailerLite, account 2832216, form 205427438177486512
// ("Micknack Stacks Subscriber List", double opt-in ON, no reCAPTCHA).
// Switching services means changing these three values and nothing else.

window.MICKNACK_NEWSLETTER = {
  action: "https://assets.mailerlite.com/jsonp/2832216/forms/205427438177486512/subscribe",
  emailField: "fields[email]",
  extra: {
    "ml-submit": "1",
    anticsrf: "true",
  },
};
