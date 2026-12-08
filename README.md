# ALLFIX Services Xpress

ALLFIX Services Xpress connects customers with local service professionals across Nigeria. The site uses static HTML, CSS, and browser JavaScript, with a small Node.js server for page routing, form submissions, and the compliance dashboard.

## Run locally

Use Node.js 18 or newer.

```sh
npm start
```

Open [http://localhost:3000](http://localhost:3000). The server uses port 3000 by default; set the `PORT` environment variable to use another port.

## Pages

- `/` — Home
- `/request-service` — Customer service request
- `/become-vendor` — Vendor application
- `/about` — About and service process
- `/contact` — Contact form and support information
- `/blog` — Published ALLFIX articles
- `/client-terms` and `/vendor-terms` — Terms and conditions
- `/privacy-policy` and `/disclaimer` — Legal information
- `/admin` — Requests, vendors, blog posts, and agreement records

## API

- `POST /api/requests` — Create a service request and record client terms acceptance
- `POST /api/vendors` — Submit a vendor application and record vendor terms acceptance
- `POST /api/contact` — Submit a contact message
- `GET /api/requests`, `/api/vendors`, `/api/agreements`, and `/api/stats` — Dashboard data

Local development can use `data/db.json`. Production writes use Supabase; the server does not treat deployment files as durable storage.

## Property and vehicle listings

Run `supabase-marketplace-migration.sql` and `supabase-properties-migration.sql` in the Supabase SQL Editor when upgrading an existing database. They create the owner-submission, vehicle, and vendor-work tables, add the published-listing reference, and add the property state and listing-purpose fields used by the sale/rent filters. New installations can use `supabase-schema.sql`.

Run `supabase-listing-images-migration.sql` for an existing database before posting new property or vehicle photos. Uploaded listing photos are stored in the public `listing-images` bucket using unique object paths, while browser clients are blocked from changing or deleting those files. The database stores image URLs rather than large Base64 photo data.

Submissions from **List With Us** are saved as `pending_review`. An administrator must review and publish each submission before it appears in the public properties or cars inventory. Publishing creates the public inventory record and marks the submission as published.

Production needs `SUPABASE_URL` and the server-only `SUPABASE_SERVICE_ROLE_KEY` configured in Vercel. If a Supabase write fails, the API returns an error instead of reporting that the submission succeeded.

## Identity verification storage

Run `supabase-identity-verification-migration.sql` in the Supabase SQL Editor for an existing database. New installations can use the updated `supabase-schema.sql`. The server needs `SUPABASE_URL` and a server-only `SUPABASE_SERVICE_ROLE_KEY`; identity files are uploaded to the private `identity-verification` bucket and can only be opened from the authenticated admin dashboard. Do not use an anon key for server-side identity storage.

## Blog posts

For an existing Supabase project, run `supabase-blog-posts-migration.sql` to create the posts table, then run `supabase-blog-images-migration.sql` to add the cover-image columns and bucket. New installations can use `supabase-schema.sql`. Sign in to `/admin`, open **Blog Posts**, upload an optional cover image, then choose **Save Draft** or **Publish Post**. Only published posts appear at `/blog`; drafts and post editing require the authenticated admin session.

When Supabase is not configured, identity files are stored under `data/private-identity/`, outside the public website directory. This folder is excluded from version control.

## Vendor onboarding migration

For an existing Supabase project, run `supabase-vendor-onboarding-migration.sql` in the Supabase SQL Editor if vendor applications fail to save or the admin portal cannot load vendors. It creates or adds the vendor and agreement schema and configures the private identity file bucket. The migration is safe to rerun. After it completes, reload the admin portal and check the Vendors tab before asking an applicant to submit again.
