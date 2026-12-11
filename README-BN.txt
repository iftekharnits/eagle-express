# Eagle Express Website — Starter Project

This is a responsive courier website starter using your supplied Eagle Express artwork, public shipment lookup, and a protected admin login backed by Supabase.

## Included
- `index.html` — public home and tracking page
- `admin.html` — admin sign-in and shipment manager
- `styles.css` — responsive navy/red design
- `app.js`, `admin.js` — tracking and admin behavior
- `config.js` — Supabase project settings (public anon key only)
- `supabase.sql` — database, tracking function and access policies
- `assets/eagle-express-logo.jpg` — cropped from your supplied logo image

## Important: what works and what does not
- The website can show Eagle Express shipment records after you connect Supabase and publish it.
- Admins add a shipment or add a new status event in the admin page.
- A FedEx/DPD tracking number does **not** automatically reveal carrier scans merely by entering it here. Automatic external-carrier tracking requires an approved API/account and a secure server-side integration. This starter does not claim to have that connection.
- Do not put carrier API secrets or a Supabase `service_role` key in browser files.

## Setup (one-time)

### 1. Create the database
1. Open https://supabase.com/ and create a project.
2. In the project, open **SQL Editor** → **New query**.
3. Copy all contents of `supabase.sql`, paste, and click **Run**.
4. Open **Project Settings → API**. Copy the Project URL and the `anon` / publishable public key.

### 2. Connect the website
1. Open `config.js`.
2. Replace `PASTE_YOUR_SUPABASE_PROJECT_URL_HERE` with your Project URL.
3. Replace `PASTE_YOUR_SUPABASE_ANON_KEY_HERE` with the anon/public key.
4. Never use the `service_role` secret key in this file.

### 3. Create your admin login
1. In Supabase open **Authentication → Users**.
2. Choose **Add user** and create your private admin email/password.
3. Keep this login private. The SQL policies in this starter allow authenticated users to manage shipments, so only create trusted admin accounts.

### 4. Publish free on GitHub Pages
1. Sign in to GitHub as `iftekharnits`.
2. Create a new public repository, for example `eagle-express`.
3. Upload all files and the `assets` folder from this project. Keep the folder structure unchanged.
4. Open repository **Settings → Pages**.
5. Under Build and deployment choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
6. GitHub will show the website address after deployment. The public page is `/`; admin page is `/admin.html`.

### 5. Add and update parcels
1. Open your published website and add `/admin.html` to the end of the address.
2. Sign in using the Supabase admin email/password.
3. Enter tracking number, origin, destination, current location and status.
4. Click **Save shipment / Add update**. To add another scan for the same parcel, use the same tracking number and change status/location/note. A new history event will be appended.
5. Customers enter that same Eagle Express tracking number on the home page.

## Carrier API integration
To show real FedEx or DPD events automatically, first obtain API access directly from the carrier or its approved shipping partner. The integration must run on a secure server or serverless function; API credentials must not be placed in `app.js`, `admin.js`, or `config.js`. Carrier account/API access, supported tracking products and permissions depend on the carrier and your contract.

## Before going live
- Replace the WhatsApp number in `index.html` if needed.
- Add your real business email/address and service destinations.
- Set up a custom domain if desired.
- Test with a sample shipment and remove the sample record before launch.
- Add stronger admin authorization/role restrictions if you later invite multiple staff members.
