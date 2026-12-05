// ============================================================================
// Turning a Stripe order into something Pirate Ship can use.
// ============================================================================
//
// Pirate Ship has no link that opens its ship form with an address filled in,
// so there are two ways to get an address across, and this file serves both:
//
//   addressText   the address as a block of plain text, ready to paste into
//                 Pirate Ship's address box (the HUB copies it with one click)
//   pirateShipCsv every waiting order as a spreadsheet Pirate Ship imports
//                 (name, street, city, state, ZIP, country and an order id)
//
// Kept apart from shop.js so it can be tested on its own, and so it does not
// start a server just by being read.

// Stripe's shipping address, or the billing one if there is none.
export function addressOf(session) {
  const collected = (session.collected_information && session.collected_information.shipping_details) || {};
  const legacy = session.shipping_details || {};
  const details = collected.address ? collected : legacy;
  const address = details.address || {};
  const customer = session.customer_details || {};
  return {
    name: details.name || customer.name || "",
    line1: address.line1 || "",
    line2: address.line2 || "",
    city: address.city || "",
    state: address.state || "",
    postal: address.postal_code || "",
    country: address.country || "",
    email: customer.email || "",
    phone: customer.phone || "",
  };
}

// The usual way a US address is written, one line each. A country is only
// added when it is not the US, since a US label does not need it.
export function addressText(a) {
  const lines = [
    a.name,
    a.line1,
    a.line2,
    [a.city, [a.state, a.postal].filter(Boolean).join(" ")].filter(Boolean).join(", "),
    a.country && a.country !== "US" ? a.country : "",
  ];
  return lines.filter(Boolean).join("\n");
}

// What was chosen on each piece (the post length, the hoop size), which
// checkout records on the session as opt_<piece> notes.
export function chosenOptions(session) {
  const metadata = session.metadata || {};
  return Object.keys(metadata)
    .filter((key) => key.startsWith("opt_"))
    .map((key) => metadata[key])
    .join("; ");
}

function csvCell(value) {
  const text = String(value ?? "");
  // A cell that starts with = + - or @ would be run as a formula by a
  // spreadsheet, and it is text a stranger typed into a checkout.
  const safe = /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
  return /[",\n\r]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
}

// One row per order, with the headings Pirate Ship recognises on its own.
// Weight and package size are left out on purpose: they are chosen in Pirate
// Ship, and a guessed weight would be a guessed price.
export function pirateShipCsv(orders) {
  const header = [
    "Name",
    "Address 1",
    "Address 2",
    "City",
    "State",
    "ZIP",
    "Country",
    "Email",
    "Order ID",
    "Items",
  ];
  const rows = orders.map((order) => {
    const a = order.address || {};
    return [
      a.name,
      a.line1,
      a.line2,
      a.city,
      a.state,
      a.postal,
      a.country || "US",
      a.email,
      String(order.id).slice(-10),
      (order.items || [])
        .map((item) => `${item.qty > 1 ? item.qty + " x " : ""}${item.title}${item.variation ? " (" + item.variation + ")" : ""}`)
        .join("; "),
    ];
  });
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
