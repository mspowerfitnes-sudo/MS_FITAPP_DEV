# MS Fitness Gym — Rayachoti

A responsive, animation-led front-end MVP for MS Fitness Gym.

## Use it locally

Open `index.html` in a current desktop browser. The dedicated staff workspace is at `admin.html`. No build system is required.

For registrations to appear in the dashboard reliably, serve both pages from the same local address rather than opening the files directly. From this folder, run `python -m http.server 4173`, then open `http://127.0.0.1:4173/`.

## Demo admin access

- Email: `admin@msfitness.local`
- Password: `MSFitness@2026`

The website stores registrations and renewals in the current browser's `localStorage`; it is a working demonstration of the intended customer and admin flows, not a production database.

## Production work still required

1. Move customers and membership history to a secure backend database.
2. Replace the front-end demonstration login with server-side authentication and real administrator accounts.
3. Connect an approved WhatsApp Business API provider (such as Meta Cloud API/Twilio) and a scheduled job to send registration and seven-day expiry reminders automatically.
4. Set the true business phone number in `app.js` (`PHONE_NUMBER`) and add final pricing, address, photographs, privacy policy, and payment integration.
