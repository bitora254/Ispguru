# ISP GURU

WiFi billing and ISP management starter for BIT MTAANI.

## Deploy on Netlify

- Build command: `npm run build`
- Publish directory: `dist`
- Node.js: 20 or newer

## Current scope

This repository currently contains a responsive frontend starter with demo customer, package and payment records. Browser-local demo changes are not a production database.

## Production integrations still required

- Managed PostgreSQL database and secure API
- Linux gateway/VPS hosting WireGuard and FreeRADIUS
- MikroTik RouterOS 7 integration over VPN
- M-Pesa Daraja payment initiation and verified callbacks
- SMS provider, background jobs, audit logs and monitoring

Do not use demo mode to provision real customer internet access or reconcile real payments.