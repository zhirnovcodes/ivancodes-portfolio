# Cloudflare setup

`ivancodes.dev` is already on Cloudflare and the DAW is already deployed there. Three kinds of Workers share the domain.
All are static files only, except that the portfolio runs a tiny Worker for `/` to set link-preview tags and for
`/api/*` to send the Contact Me form (`worker/index.ts`). The most specific route wins.

| Route | Worker | Deployed from |
|---|---|---|
| `ivancodes.dev/*` | `ivancodes-portfolio` | this repo, push to `main` |
| `ivancodes.dev/plugins/<name>/*` | `plugin-<name>` | the plugin's repo, tag `v*` |
| `ivancodes.dev/daw*` | `ivandaw` | ivan-daw, push to `main` |

Wrangler creates the Workers and routes on the first deploy. Don't create them by hand, and don't connect the repos in
Cloudflare's own Git integration: GitHub Actions does the deploying.

## Once

1. **DNS.** Dashboard → `ivancodes.dev` → DNS → Records. The root (`ivancodes.dev` / `@`) must have a record with the
   **orange cloud (Proxied)**. It has one today, because `/daw/` works. Keep it. Its target doesn't matter: the Worker answers first.
2. **API token.** Reuse the token you made for ivan-daw if you saved it (GitHub can't show a secret again). Otherwise:
   My Profile → API Tokens → Create Token → template **Edit Cloudflare Workers**.
   - Account Resources: your account
   - Zone Resources: Specific zone → `ivancodes.dev`
   - Copy the token now; it is shown once.
3. **Account ID.** Dashboard → Workers & Pages → Account ID, on the right.

## For each repo (portfolio, Ivamp, every new plugin)

4. Add both secrets, in GitHub → repo → Settings → Secrets and variables → Actions, or:

   ```
   gh secret set CLOUDFLARE_API_TOKEN  -R zhirnovcodes/<repo>
   gh secret set CLOUDFLARE_ACCOUNT_ID -R zhirnovcodes/<repo>
   ```

   Each command asks for the value. Never commit the token.

## First deploy

5. Release Ivamp first ([plugins.md](plugins.md), "Ivamp: first release"), so My Music has something to open.
   Check `https://ivancodes.dev/plugins/ivamp/`.
6. Push this repo:

   ```
   cd C:\Work\ivancode_portfolio_2_0
   git init -b main
   git remote add origin https://github.com/zhirnovcodes/ivancodes-portfolio.git
   git add -A
   git commit -m "Portfolio v1: desktop and My Music"
   git push -u origin main
   ```

7. Check `https://ivancodes.dev/`, `https://ivancodes.dev/?page=MyMusic` and that `https://ivancodes.dev/daw/` still works.

## Contact form (Email Routing)

The Contact Me form sends email through Cloudflare Email Routing (`send_email` in `wrangler.jsonc`). Do this once,
**before** pushing the contact form, or the deploy fails:

1. Dashboard → `ivancodes.dev` → Email → Email Routing → **Enable**. Let it add its MX and TXT records. (Only if no other
   mail service uses `@ivancodes.dev`; Email Routing replaces its MX records.)
2. Email Routing → Destination addresses → add `ivanzhirnov170991@gmail.com` and click the link in the email it sends.
3. Push. Messages come from `contact@ivancodes.dev`; reply and it goes to the visitor (Reply-To).

If messages stop arriving, check Workers & Pages → `ivancodes-portfolio` → Logs for `contact: send failed`.

## If something is wrong

| You see | Cause |
|---|---|
| 522 on `ivancodes.dev` | The portfolio isn't deployed yet, or the route is missing (zone → Workers Routes). This is today's state. |
| "My Music could not be loaded" | `/plugins/ivamp/` gives 404: Ivamp isn't released. |
| Deploy fails: authentication error | The token lacks this account or the `ivancodes.dev` zone, or a secret is missing in that repo. |
| Deploy fails on `send_email` / destination address | Email Routing is off, or the address is not verified ("Contact form" above). |
| Contact Me: "The message could not be sent" | The same, or Gmail rejected it: see the Worker's logs. |
| DNS error on `www.ivancodes.dev` | There is no `www` record. Optional: add a proxied one and a Redirect Rule to `https://ivancodes.dev`. |
