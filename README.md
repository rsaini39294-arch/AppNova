# AppNova — single-app download website

This is a single-app website with a Supabase-backed admin login and dashboard. Visitors can read app information and download the latest APK. The admin can update app details, upload a new APK, and add/remove screenshots.

## What you need
- A free Supabase project.
- A Cloudflare Pages account (or another static-site host).
- Your APK and app screenshots.

## 1. Set up Supabase
1. Create a project at https://supabase.com/.
2. Open **Project Settings → API**. Copy the Project URL and anon/public key.
3. Put both values in `config.js`. Never use the `service_role` key in website files.
4. In Supabase, open **SQL Editor → New query**. Paste all of `setup.sql` and run it.
5. Open **Authentication → Users** and create your admin user with your email and a strong password. If email confirmation is enabled, confirm the account.
6. In SQL Editor, replace the sample email in the final commented SQL statement in `setup.sql` with your admin email, remove the leading `--` from the two SQL lines, and run them. This grants admin permissions to that account only.

## 2. Publish the website
1. Upload the contents of this folder (not the ZIP itself) to a GitHub repository.
2. In Cloudflare Pages, create a project connected to that repository.
3. Use the default static-site settings; leave the build command empty and set the output directory to `/`.
4. Your website will receive a `pages.dev` address. Open it and test the public page and `/admin.html`.

## 3. Use the admin dashboard
1. Open `https://YOUR-SITE.pages.dev/admin.html`.
2. Sign in with the admin email/password created in Supabase.
3. Edit the app details, choose an APK file, add screenshots, and press **Save and publish changes**.
4. Visitors see the published details and download link on the home page.

## Important notes
- This starter configures a 50 MiB maximum upload size in the Supabase Storage bucket. Increase the bucket limit only after checking your Supabase plan's current limits. APKs larger than the configured limit will not upload.
- Replacing the APK creates a new stored file and updates the public download link. Old APK files are not automatically deleted from storage; delete old files from Supabase Storage when you no longer need them.
- Android in-place updates generally require the same package/application ID, the same signing certificate/key, and a higher `versionCode`. Website upload alone does not force-update already-installed copies; users download and install the new APK.
- The public download bucket means anyone with an asset URL can access that file. Admin-only upload/delete is enforced by Supabase Row Level Security policies.
- The anon/public key is designed for browser use. Never put a service-role/secret key in `config.js`.
- Update `privacy.html` so it truthfully describes your actual app before publishing.
- This is a starter template: configure Supabase and test with a non-admin visitor account before sharing it publicly.
