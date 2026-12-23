# IUPRAI website

The source of https://iuprai.org. GitHub Pages builds it automatically (Jekyll). There is no server, database or login to maintain.

This repository is public. Never put applications, phone numbers, addresses, passwords or keys in it, even briefly: history keeps them.

## First-time setup

1. The GitHub organization is **iuprai-web** (https://github.com/iuprai-web). Make sure at least two office bearers are owners.
2. In it, create a **public** repository named `iuprai-web.github.io` and upload everything in this folder, including the folders that start with `_`.
3. In the repository, open Settings > Pages. Choose **Deploy from a branch**, `main`, `/ (root)`. The site appears at `https://iuprai-web.github.io` in a few minutes. Check it there first.
4. In the organization's Settings > Pages, **verify the domain** `iuprai.org`. GitHub gives you a TXT record to add at GoDaddy. This stops anyone else from claiming the domain on GitHub.
5. In the repository's Settings > Pages, enter `iuprai.org` as the custom domain.
6. At GoDaddy, open DNS for iuprai.org. Remove the existing "parked" A record and any `www` record, turn off forwarding, and add:

   | Type | Name | Value |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | `iuprai-web.github.io` |

7. When the DNS check passes (up to a day), tick **Enforce HTTPS**.

## Updating the site

Open a file on github.com, click the pencil, edit, and commit. The site updates in a few minutes. If a build fails, GitHub emails you and the old version stays up.

| To change | Edit |
|---|---|
| Events | `_data/events.yml` |
| Committee | `_data/committee.yml` (photos in `assets/img/team`) |
| Award winners | `_data/award_winners.yml` |
| Award dates and rules | `dissertation.html` |
| Meeting minutes | `_data/meetings.yml` (PDFs in `assets/docs`) |
| Fees and bank details | `_includes/fees.html`, `membership_form.html`, and the PDF and Word forms |
| Email, form link, members sheet | `_config.yml` |

## Weekly membership update

Choose one way.

**Google Sheet (easiest for non-technical editors)**

1. Create a new Google Sheet named "IUPRAI members (PUBLIC)" and import `_data/members.csv`. Keep the column names `number, name, type, affiliation, homepage`. Add no private columns: everything in this sheet is public.
2. File > Share > Publish to web. Choose that one sheet and **Comma-separated values (.csv)**. Copy the link.
3. Paste it into `members_sheet_csv` in `_config.yml`.
4. Each week, add approved members to the sheet. The website follows within minutes.

If Google is unreachable, visitors see the list in `_data/members.csv`, so refresh that file now and then.

**GitHub only:** edit `_data/members.csv` directly. This keeps a full history of who changed what.

## Forms

1. Sign in to the IUPRAI Google account, open script.google.com, paste `tools/create-forms.gs`, and run `createMembershipForm`.
2. Open the form it logs, test it signed out, and put the link in `membership_form_url` in `_config.yml`.
3. For an event, set the event name, run `createEventForm`, and put the link in the event's `register:` line in `_data/events.yml`.

The response sheets are private. Share them with named people only, never by link, and delete data you no longer need.

## Security checklist

What the site already does: static files only, no third-party scripts, fonts or trackers, a Content Security Policy that blocks everything not from this site, and spreadsheet text that is never treated as code. What remains is protecting the accounts that can change it:

- [ ] GitHub: require two-factor authentication for the whole organization (Settings > Authentication security).
- [ ] GitHub: protect `main` with a ruleset that blocks force pushes and deletion, and requires a pull request with one approval. A second person then sees every change, including any to the bank details.
- [ ] GitHub: give write access only to those who edit the site. Remove people when their term ends.
- [ ] GitHub: turn on secret scanning and push protection. Install no third-party apps.
- [ ] GoDaddy: two-factor authentication, domain lock, auto-renew, and a recovery email that is not on iuprai.org. Whoever controls this account controls the site.
- [ ] GoDaddy DNS: never add a wildcard (`*`) record. Delete records for services you stop using.
- [ ] GoDaddy DNS: until iuprai.org sends email, stop others from forging it with two TXT records: name `@`, value `v=spf1 -all`; name `_dmarc`, value `v=DMARC1; p=reject`. Change these before setting up email on the domain.
- [ ] Google: two-step verification on the IUPRAI account, and few editors on the public members sheet.
- [ ] Every few months: check the bank details on the Join page, the access lists, and that links still work.

When editing pages, do not add `<script>` tags, embedded widgets or inline `style=` attributes. The security policy blocks them on purpose.
