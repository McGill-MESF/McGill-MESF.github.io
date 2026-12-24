# MESF website

The website of McGill Engineering & Science in Finance. This guide is for club executives. You don't need to know how to code.

**How it works:** the words and photos live in simple files. Change a file, and the site is rebuilt from it. You should never need to touch `src/pages`, `src/components` or `src/styles` for routine updates.

**Two rules for content files:** keep the spacing at the start of each line, and leave a line empty after the colon if you have no value. If something is wrong, the build stops and names the file and field.

## See the site on your computer
1. Install [Node.js](https://nodejs.org), version 22 or newer (once).
2. Open a terminal in this folder and run `npm install` (once).
3. Run `npm run dev` and open http://localhost:4321. Your changes appear as you save. Press Ctrl+C to stop.

If a change does not appear, stop it and run `npm run dev` again.

## Open or close recruitment
In `src/content/settings.yaml`, under `recruitment`:
- `status`: `soon`, `open` or `closed`. It controls the "Join the team" button, which is grey unless it is `open`
- `recruitmentForm`: the link to the form for joining the team. Add it before you switch to `open`.

To avoid changing the site every semester, use one permanent form: set `status: open` once, then open and close the form itself in Microsoft Forms. The site names no semester or date and sends students to Instagram for those.
- `memberForm`: the link behind "Join as a member", which always works

## Add a paper or deck
1. Put the PDF in `public/research/`, for example `2027-04-options-pricing.pdf`. Make sure it is cleared for publication, including any licensed data.
2. In `src/content/research/`, create a file with a similar name ending in `.md`:

```
---
title: Title of the work
arm: quantitative-finance        # or fundamental-finance
type: paper                      # or deck
date: 2027-04-15
authors: [First Last, First Last]
summary: Two or three sentences in plain language.
pdf: 2027-04-options-pricing.pdf
tags: [options]
---
```

It appears on the arm's page and the homepage. Filters appear once an arm has more than six items.

## Add an event
1. Create a file in `src/content/events/`, named with the date and firm, such as `2027-02-10-firm-name.md`:

```
---
firm: Firm name
title: Title of the event
format: Campus talk
date: 2027-02-10
place: Room or address
summary: One sentence about the event.
photos:
  - file: 2027-02-10-firm-1.jpg
    alt: What the photo shows, without naming anyone
    caption: Short caption
    focus: 50% 30%          # optional: which part to keep when cropped
---
Two or three sentences for the Events page.
```

2. Put photos in `src/assets/events/`, only once the people and the firm have agreed. Photos there are kept out of Git until you allow each one in `.gitignore`.
   The site crops every event photo to the same 4:5 shape and darkens it slightly, so upload the normal version.
3. If it is a new firm, its name is shown as text. To show its logo instead, add it to `src/content/partners.yaml`.

If you only know the term, add `when: Winter 2026`. The page then shows that, and `date` only sets the position in the list.

Future events show under "Coming up", then move to past events by themselves the day after. The homepage and the Partners page list firms from these files, so spell a firm's name the same way each time.

## Add or replace a headshot
Put the photo in `src/assets/headshots/`, named like the person's `id` in `team.yaml`: `firstname-lastname.jpg`. Use a portrait photo at least 1200 pixels tall. Without a photo, the person's initials are shown.

## Update the team each year
1. In `src/content/team.yaml`, replace the names, roles and departments. The `id` is the name in lowercase with a hyphen. `teams` sets where the person appears: `[execs]`, `[quant]`, `[fund]`, or two of them for an arm's head.
2. In `src/content/arms.yaml`, set `lead` to the new heads' ids.
3. In `src/content/settings.yaml`, change `teamTerm`, and `numbers` if they have changed. The size of the team is counted for you.
4. Replace the headshots.

## Add a partner
In `src/content/partners.yaml`, use `type: sponsor` only for a firm that has agreed to sponsor the club, and `type: hosted` to give a logo to a firm met at an event. Put logos in `src/assets/partners/` and name the file in the `logo` line. Without one, a hosted firm's name is shown instead.

## Add a firm where alumni work
Add it to `src/content/alumni-firms.yaml`, following the example there, and put its logo in `src/assets/alumni/` if you have permission to use it. Only list firms you can back up with a real person. The logos appear on the homepage and the About page.

## Preview and live
In `settings.yaml`, `preview: true` shows yellow placeholders and hides the site from search engines. `preview: false` is the live site. It refuses to build while the sponsor details are missing. A missing event date does not stop it: that line is simply left out, so check it yourself. The alumni section is also left out while its list is empty.

## Publish changes
The site is hosted for free by GitHub Pages. Every change saved to the `main` branch is checked, then put online within a few minutes. If a check fails, the live site stays as it was.

- **In the browser:** open the file on GitHub, click the pencil, make the change and choose "Commit changes". To add a file, open its folder and choose "Add file".
- **To see how it went:** open the "Actions" tab. A red cross means the change is not online. Click it to read which file and field to fix.

Nothing goes online while the repository is private. The repository must be named `ACCOUNT.github.io`, with the name of the account or organization that owns it, or links will not work.

## Accounts
These should belong to a club email, never to one student. Never write passwords here.

| Account | Owner | Notes |
|---|---|---|
| GitHub | Organization `McGill-MESF` | Keep at least two execs as owners, and add the new ones before the old ones leave |
| Hosting | GitHub Pages | Free, comes with the GitHub account |
| Domain | `[not bought: waiting for EUS confirmation]` | |
