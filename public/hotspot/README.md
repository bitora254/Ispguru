# ISP GURU / Bit Mtaani MikroTik Hotspot portal

These files are RouterOS Hotspot HTML templates, not a router configuration, payment gateway, or RADIUS server.

## Install

1. Back up the router's current Hotspot files.
2. In WinBox → Files, open the HTML directory used by the Hotspot server profile.
3. Upload `login.html`, `packages.json`, `status.html`, `logout.html`, and RouterOS's existing `md5.js`. Keep the other RouterOS files.
4. Confirm the Hotspot Server Profile points to this HTML directory.
5. Test on one client before rolling out to customers.

## Customer package picker

The login page now displays hotspot offers in a 2-column mobile-friendly grid above voucher login. Each card shows package name, KSh price, duration, and FUP allowance (or **UNLIMITED**). Admin download/upload speed limits are not shown to customers. Selecting a card highlights it and explains that online checkout is not enabled yet; voucher login remains functional.

The page reads `packages.json` from the same directory. Only publish customer-safe fields. Example:

```json
{
  "packages": [
    {"id":"daily","name":"Daily","price":50,"duration":"24 Hours","fupLimitGb":null,"type":"hotspot","enabled":true},
    {"id":"weekly","name":"Weekly","price":250,"duration":"7 Days","fupLimitGb":20,"type":"hotspot","enabled":true}
  ]
}
```

An empty array is included until real hotspot packages are published. The dashboard's Firestore packages are currently protected by admin-only rules and are not automatically synchronised to this static RouterOS page. A secure backend/config publishing endpoint is needed for automatic updates. Do not weaken Firestore rules to make admin records public.

## Designs, themes and advertising

Existing URL variants remain supported: default premium design, `?design=minimal`, `?design=cards`; ocean/blue theme by default, `?theme=purple`, or `?theme=green`. The existing advertising strip remains at the top.

## Voucher and Smart TV / MAC login

Voucher login retains the RouterOS Hotspot form and CHAP flow. The Smart TV checkbox submits RouterOS's `$(mac)` value as username with a blank password. This only works if MAC login is deliberately enabled and that MAC account is already authorised locally or through RADIUS. It does not authorise unknown TVs.

Use a controlled allow-list. MAC addresses can be spoofed and are not payment proof. A safer future workflow registers a TV MAC to a customer account in the ISP backend, then provisions only that approved device through router/RADIUS integration.

## Payment and provisioning — later stage

M-Pesa STK push, callback verification, automatic package activation, expiry, FUP/device enforcement, PPPoE expired/account-not-found pages, and automatic MikroTik provisioning are not included in this portal-only stage. These require a secure server-side backend. Never put M-Pesa secrets or MikroTik credentials in browser code or public JSON.
