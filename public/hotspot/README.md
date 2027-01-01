# ISP GURU / Bit Mtaani MikroTik Hotspot portal

These are RouterOS Hotspot HTML templates. They are not a router configuration or a RADIUS server.

## Install

1. Back up the router before changing its Hotspot files.
2. In WinBox, open **Files** and locate the Hotspot HTML directory used by the Hotspot server profile.
3. Upload `login.html`, `status.html`, and `logout.html` (and RouterOS's existing `md5.js`) into that directory. Keep the existing error page and other RouterOS files.
4. In **IP → Hotspot → Server Profiles**, confirm the profile's HTML Directory points to the folder containing these files.
5. Test from a normal client device before switching all customers to the new page.

## Smart TV / MAC address login

The checkbox fills the username with the connecting device's RouterOS-provided `$(mac)` value and submits a blank password. This only works when the router is deliberately configured to allow MAC login and the matching MAC account is authorised locally or through RADIUS. It does not register or authorise unknown TVs by itself.

Use a controlled allow-list. MAC addresses can be spoofed and should not be treated as strong identity or payment proof. For TV support, the safer workflow is to register the TV's Wi-Fi MAC address against the customer's paid account in the ISP backend, then have the backend provision the authorised router/RADIUS entry.

RouterOS profile support for MAC login varies by RouterOS version and profile configuration. Check the current RouterOS manual and test on one router first.

## Design and advertising

The login page includes a Bit Mtaani advertising strip and supports URL parameters:
- `?design=minimal` or `?design=cards` (default is premium)
- `?theme=purple` or `?theme=green` (default is ocean/blue)

The admin package form saves a design, theme and advert copy in Firestore. The static router page cannot read Firestore directly, so these saved settings do not automatically change the router's page yet. A secure ISP GURU backend/config endpoint is required to publish per-package advert content and styles to the router portal.

## Not included yet

This template does not perform payment collection, package activation, account lookup, time/data enforcement, device-count enforcement, FUP enforcement, PPPoE expired/account-not-found checks, or router API provisioning. Those require the authenticated backend and MikroTik/RADIUS integration. Do not expose router credentials in the browser.
