# Content Guide

This guide is for anyone who needs to update the Isentropic Robotics
website's content: blog posts, board members, events, research write-ups,
products, and volunteer roles. It does not assume you have used a
terminal, installed any software, or written Markdown before. Every term
that might be unfamiliar is explained the first time it appears.

If you get partway through a procedure and something does not match what
you see on screen, stop and ask a developer before saving. It is much
easier to fix a change before it is saved than after.

## The admin editor

The quickest way to add or change content is the admin editor at
`https://isentropic.tech/admin/`. It is a form-based editor: you pick a
kind of entry (blog post, event, research entry, product, volunteer role,
or board member), fill in its fields, write the text, and save. Saving
commits the change to GitHub for you, and the live site rebuilds within
a few minutes, exactly as if you had edited the file on GitHub by hand.
Everything the rest of this guide says about fields, drafts, and writing
still applies; the editor just puts a form in front of it.

The editor page is not linked from the site and is not meant for
visitors. It is not secret, though: what protects the site is that
nothing can be saved without a GitHub token belonging to someone with
write access to the repository.

### Getting a token (once)

The editor signs you in with a **personal access token**, a long code
that stands in for your GitHub password for this one purpose. Before you
can make one, your GitHub account must already have write access to the
website's repository, `raidenlunari/Isentropic-Website`: a token can
only carry access its owner already has. If you are not yet a
collaborator on that repository, ask a developer to add you first.

Which kind of token you can make depends on whose repository it is.
The repository belongs to a personal GitHub account, and GitHub's
**fine-grained** tokens can only reach repositories owned by the token's
own account or by an organization it belongs to. So:

- **If you are signed in as the account that owns the repository**, make
  a fine-grained token: **Settings → Developer settings → Personal
  access tokens → Fine-grained tokens → Generate new token**. Under
  **Repository access** choose **Only select repositories** and pick
  `Isentropic-Website`; under **Permissions → Repository permissions**
  set **Contents** to **Read and write** (GitHub adds **Metadata: Read**
  by itself). Nothing else is needed.
- **If you are a collaborator**, make a classic token instead:
  **Settings → Developer settings → Personal access tokens → Tokens
  (classic) → Generate new token (classic)**, and tick the **repo**
  scope. (If the repository is ever moved into a GitHub organization,
  members can use fine-grained tokens too.)

In either case, give the token a name you will recognize later, such as
"Isentropic website editor", and an expiry. A year is a sensible choice;
put a reminder in your calendar, because the editor simply stops working
when the token expires and a new one is a two-minute job. Click
**Generate token** and copy it: GitHub shows it only once.

Treat the token like a password. It lets anyone who has it change
anything in the website's repository, its code as well as its content,
and changes go live automatically. If you think it has leaked:

1. Delete the token on the same GitHub page and make a new one.
2. Tell a developer, so they can check the repository's recent commits.

### Signing in and saving

1. Open `https://isentropic.tech/admin/` and click **Sign In Using
   Access Token**, then paste your token. (The sign-in box also has a
   link that opens GitHub's fine-grained token page with the name and
   permission already filled in; that shortcut only works for the
   account that owns the repository, and you still choose the repository
   and expiry.) Your browser remembers the token, so you only do this
   once per browser; if you use a private window or clear your browser
   data, you will be asked for it again, so keep it somewhere safe.
2. Choose a kind of entry in the left-hand list and click **New** to
   start one (on a phone it is an icon-only button at the top of the
   list), or click an existing entry to change it.
3. Fill in the fields. Each has a short note beneath it saying what it is
   for. They are the same fields the tasks below describe, under
   friendlier names; the table after this list maps one to the other.
4. Click **Publish**. That is the editor's word for save: it commits the
   change to GitHub straight away, and the live site rebuilds within a
   few minutes.

For a blog post, leave the **Draft** switch on while you are still
writing (the post stays hidden from the site) and switch it off when the
post is ready. **Publish** saves the file either way; only the Draft
switch decides whether the post is visible. Only blog posts have a draft
switch: every other kind of entry goes live on the next rebuild as soon
as it is published, so check it before clicking Publish. If the editor
ever says "Draft backup restored", that is just your unsaved typing
being brought back in this browser; it has nothing to do with the Draft
switch, and nothing has been saved to the site.

| In the tasks below | In the editor |
| --- | --- |
| `title` | Title, Event name, Product name, or Role title |
| `summary` | Summary |
| `tier` (`major`, `progress`, `standard`) | Card style: "Major", "Progress update", or "Standard" |
| `topics` (`community`, `research`, `product`) | Also show on: Community page, Research page, Products page |
| `draft` | Draft |
| `name`, `role`, `photo`, `alt` (board) | Full name, Title, Headshot, Photo description |
| `authors`, `abstract`, `synopsis`, `manuscriptAvailable` | Authors, Abstract, Synopsis, Manuscript available on request |
| `kind`, `status`, `links` | Kind, Status, Related links |
| `category`, `location`, `commitment`, `open`, `order` | Category, Location, Time commitment, Open to applicants, Order |
| the text below the frontmatter | Body, Details, Bio, or the long field at the end of the form |

Images: for a board member's headshot, use the **Headshot** field, and
describe the person in **Photo description**. Inside the text of a blog
post, product, or role, the toolbar's image button uploads to
`public/images/uploads/`; inside a research entry it uploads to
`public/images/research/`. The upload dialog has an **Alt Text** box:
fill it in, because it is what screen readers read aloud. The editor
renames uploaded files to lowercase with hyphens for you, so "Jane
Doe.JPG" is saved as `jane-doe.jpg`.

If the editor shows an error instead of the sign-in button, or
publishing fails, the fallback is always available: every procedure
below works directly on GitHub, and a developer can see what went wrong
in the browser's console.

## How the site is organized

The website is built from plain text files kept in a **repository** — an
online project folder on GitHub, a website for storing and tracking
changes to files. You do not need to know anything about GitHub beyond
what is in this guide: how to open a file, change its text, and save
("commit") that change.

Each kind of content — blog posts, board members, events, and so on —
lives in its own folder. Inside each folder is a **template file**, named
starting with an underscore, for example `_TEMPLATE.md`. A template is a
blank starting point: it has every field you need to fill in, with
comments explaining each one, and placeholder text such as "Replace with
..." marking what to change. Files that start with an underscore are
never shown on the live site, so the template itself stays invisible no
matter how long it sits there.

Every content file is written in **Markdown**, a simple way of marking up
plain text so it turns into a formatted webpage: for example, a line
starting with `#` becomes a heading, and a line starting with `-` becomes
a bullet point. The [Writing inside a post](#task-11-writing-inside-a-post-body)
section near the end of this guide covers the Markdown you are likely to
need.

Every content file starts with a block between two `---` lines. This is
called **frontmatter**: a short list of `field: value` pairs that hold
the structured information about the entry — its title, its date, and so
on — separate from the free-form writing that follows. Every procedure
below tells you exactly which frontmatter fields to fill in.

Once you save a change on GitHub, the live site rebuilds itself
automatically, usually within a few minutes. You do not need to notify
anyone or run any command for the change to go live.

## Editing or adding a file on GitHub

Every procedure in this guide asks you to open, copy, or create a file.
Here is how to do each of those, in the website's repository on
GitHub.com:

**To open an existing file:**
1. In the repository, click through the folders until you reach the
   file (the exact folder path is given in each procedure below).
2. Click the file's name to open it.
3. Click the pencil icon in the top-right corner of the file view to
   start editing.

**To create a new file by copying the template:**
1. Open the template file (`_TEMPLATE.md`) for editing, using the "To
   open an existing file" steps above — this leaves you looking at its
   text in an editable box.
2. Select all of its text and copy it. Then leave without saving — do
   not commit any change to the template file itself.
3. Go back to the folder, click "Add file," then "Create new file."
4. Give the new file a name (each procedure below explains how to choose
   one) ending in `.md`, and paste the copied template text into it.
5. Replace the placeholder text as instructed, then continue to the next
   step below.

**To save any change, new file or edit:**
1. Scroll to the bottom of the page.
2. In the box asking for a commit message, write one short sentence
   describing the change (for example, "Add August update post").
3. Click "Commit changes" (or "Propose changes" if you do not have
   direct write access — a developer will then need to approve it before
   it goes live).

## Task 1: Add a blog post

**Folder:** `src/content/blog/`
**Template:** `_TEMPLATE.md` in that folder

1. Create a new file in `src/content/blog/` by copying the template, as
   described above. Name it starting with today's date, in
   `YYYY-MM-DD-` format, followed by a few words describing the post,
   all lowercase and separated by hyphens — for example,
   `2026-09-03-fall-kickoff-recap.md`. The date in the file name does not
   have to match the `date` field exactly, but keeping them the same
   avoids confusion.
2. Fill in the frontmatter fields:
   - `title`: the headline, shown on index cards and at the top of the
     article.
   - `date`: the publication date, in `YYYY-MM-DD` format.
   - `summary`: one or two sentences shown beneath the title on index
     cards.
   - `tier`: the card's visual style. Choose exactly one, from this
     table:

     | `tier` value | Use it for | How it looks |
     | --- | --- | --- |
     | `major` | Product releases and full camp updates | Black border, hard shadow |
     | `progress` | Progress updates | Soft grey border |
     | `standard` | Everything else | No border |

   - `topics`: which pages this post also appears on, in addition to the
     homepage. Choose any combination of `community`, `research`, and
     `product` — or leave it as `[]` (empty) to show the post only on the
     homepage. **A single post can carry more than one topic.** For
     example, `topics: [community, product]` makes one file appear on
     both the Community page and the Products page, with no need to
     write or copy the post a second time. This is intentional: write
     the post once, and list every page it belongs on.
   - `draft`: leave this as `true` while you are still working (see Task
     2 below), and change it to `false` when the post is ready to
     publish.
3. Below the second `---` line, write the post body in Markdown. See
   Task 11 for the Markdown basics.
4. Save the file as described above. If `draft` is `false`, the post
   goes live on the next automatic rebuild.

## Task 2: Mark a post as a work in progress

Setting `draft: true` in a blog post's frontmatter hides it completely:
it gets no page of its own, does not appear in any list of posts, and is
left out of the site's subscription feed. This lets you start writing a
post well before it is ready and save your progress at any point without
it appearing on the live site by accident.

There is a real example of this in the repository already, at
`src/content/blog/2026-10-02-string-based-differential-elevator.md`, a
placeholder for the announcement of a paper that has not yet been
written — open it to see what an in-progress post looks like.

1. Open the post's file, as described above.
2. Find the `draft` field in the frontmatter and set it to `true`.
3. Save the file. The post disappears from the live site (or never
   appears, if it was never published) until you change `draft` back to
   `false`.

## Task 3: Add a board member

**Folder for the photo:** `public/images/board/`
**Folder for the entry:** `src/content/board/`
**Template:** `_TEMPLATE.md` in `src/content/board/`

Board member entries have no "work in progress" setting — there is no
`draft` field for this collection, unlike blog posts. Whatever you save
here goes live at the next automatic rebuild. Because of that, this
procedure uploads the photo first and does not save the new entry until
a real photo is already in place, so a broken image never reaches the
live site.

1. Get a photograph of the new board member ready as an image file.
   Common formats such as `.jpg` and `.png` both work, and any size or
   shape is fine — see the note below on why. Name the file after the
   person, all lowercase and separated by hyphens — for example,
   `jane-doe.jpg`.
2. Go to `public/images/board/` in the repository, click "Add file,"
   then "Upload files," and upload that photo.
3. Create a new file in `src/content/board/` by copying the template.
   Name it after the person the same way, for example `jane-doe.md`.
4. Fill in the frontmatter:
   - `name`: full name, as it should appear on their card.
   - `role`: their title on the board, shown beneath the name.
   - `photo`: the path to the photo you uploaded in step 2, starting
     with `/images/board/` — for example, `/images/board/jane-doe.jpg`.
     This must match the uploaded file's name exactly, including its
     extension (the letters after the last dot, such as `.jpg`).
   - `alt`: a plain-language description of the photo, for people using
     a screen reader and for anyone whose browser fails to load the
     image. Describe the person, not the file name — for example,
     "Headshot of Jane Doe smiling outdoors." This field is required.
   - `order`: a whole number controlling where this person's card
     appears on the board grid — lower numbers appear first. Pick a
     number not already used by another board member.
5. Below the frontmatter, write the person's bio paragraph in Markdown.
6. Save the file. **Do this only after step 2's photo is already
   uploaded and the `photo` field in step 4 points at it correctly.** Do
   not save with the template's placeholder path
   (`/images/board/replace-me.jpg`) still in the `photo` field — no file
   exists at that path, and because this collection has no way to hold
   an entry back, saving it shows a broken image on the live board
   immediately.

Board photos are cropped to a square automatically and displayed at a
fixed size on the page, which is why any photo size or shape works
without breaking the layout.

## Task 4: Replace an existing board member's headshot

**Folder for the image:** `public/images/board/`

The photo files currently in place are simple placeholder graphics; any
of them can be replaced with a real photograph at any time, using this
procedure rather than Task 3 (which is for a person who does not yet
have an entry at all).

1. Upload the new photo to `public/images/board/`: go to that folder,
   click "Add file," then "Upload files," and upload it. Common formats
   such as `.jpg` and `.png` both work, and any size or shape is fine,
   as explained under Task 3.
2. Open the board member's existing content file in
   `src/content/board/`, and set the `photo` field to the uploaded
   file's path, starting with `/images/board/` — for example,
   `/images/board/jane-doe.jpg`. This must match the uploaded file's
   name exactly, including its extension.
3. Make sure the `alt` field still accurately describes the new photo,
   and update it if it does not.
4. Save the file. You may also delete the old, now-unused image file
   from `public/images/board/`, though leaving it in place causes no
   harm.

## Task 5: Add an event

**Folder:** `src/content/events/`
**Template:** `_TEMPLATE.md` in that folder

1. Create a new file in `src/content/events/` by copying the template.
   Name it starting with the event's date in `YYYY-MM-DD-` format,
   followed by a short description — for example,
   `2026-10-04-fall-scrimmage.md`.
2. Fill in the frontmatter:
   - `title`: the event's name.
   - `date`: when it took place (or will take place), `YYYY-MM-DD`.
   - `location`: where it was or will be held.
   - `summary`: one or two sentences shown in the collapsed row on the
     Community page.
3. Below the frontmatter, write the expanded detail in Markdown —
   attendance, partner organizations, outcomes. This text only appears
   once a visitor clicks to expand the row.
4. Save the file.

## Task 6: Add a research entry

**Folder:** `src/content/research/`
**Template:** `_TEMPLATE.md` in that folder

1. Create a new file in `src/content/research/` by copying the template.
   Name it after the research topic, lowercase and hyphenated — for
   example, `wheel-traction-study.md`.
2. Fill in the frontmatter:
   - `title`: the paper or project's title.
   - `date`: publication or completion date, `YYYY-MM-DD`.
   - `authors`: a list, one name per line, of everyone who worked on it.
     At least one name is required.
   - `abstract`: one paragraph summarizing the work, shown in the
     collapsed row.
   - `synopsis`: a shorter, plain-language version of the abstract. It
     is not shown in the collapsed row alongside the abstract — it is
     the first thing inside the dropdown, above the extended detail, and
     is only visible once a visitor expands the entry.
   - `manuscriptAvailable`: whether visitors can ask for the full
     write-up. Set this to `true` to show a request form on the entry,
     or to `false` to hide that form — for example, while the full
     write-up is still being finalized.
3. Below the frontmatter, write the extended detail in Markdown: methods,
   results, and references.
4. Save the file.

## Task 7: Add a product

**Folder:** `src/content/products/`
**Template:** `_TEMPLATE.md` in that folder

1. Create a new file in `src/content/products/` by copying the template.
   Name it after the product, lowercase and hyphenated — for example,
   `gearbox-v3.md`.
2. Fill in the frontmatter:
   - `title`: the product's name.
   - `kind`: exactly one of `hardware` or `software`. This decides which
     of the two groups the product is listed under on the Products page
     (hardware is listed first, then software).
   - `status`: a short status label, such as "In development,"
     "Released," or "Retired."
   - `summary`: one or two sentences shown on the index card.
   - `links`: an optional list of related links, each with a `label`
     and a `url`. Leave this as `[]` if there are none yet; the template
     shows the format to use if you do have some.
3. Below the frontmatter, write the expanded detail in Markdown:
   specifications, requirements, documentation.
4. Save the file.

## Task 8: Open and close a volunteer role

**Folder:** `src/content/roles/`
**Template:** `_TEMPLATE.md` in that folder

To add a new role, create a new file in `src/content/roles/` by copying
the template, name it after the role (lowercase, hyphenated — for
example, `web-volunteer.md`), and fill in `title`, `category`,
`location`, `commitment`, and `order`. **Read the warning below before
choosing the `order` value** — it decides more than just this role's own
position. Write the responsibilities and qualifications in Markdown
below the frontmatter.

**A warning about the `order` field.** Every role has an `order` field, a
whole number that controls its position on the page. Roles are first
sorted by this number *across every role on the whole site*, and only
then grouped into their category sections (Engineering, Education, and
so on) — the category sections themselves appear in whatever order their
first role lands in after that site-wide sort. In practice, this means
changing one role's `order` number does not just move that role within
its own category — a very low or very high number can shift its entire
category section earlier or later on the page.

For example, suppose an Engineering role and an Education role were both
set to `order: 0`. Which of the two categories appears first on the page
would then be decided by a tie-break you cannot see in either file. The
template defaults new roles to `order: 0`, so copying it and leaving
that default in place is the easiest way to create such a tie by
accident.

Avoid this by giving each category its own block of numbers: for
example, `0` to `9` for the first category you create, `10` to `19` for
the second, and so on. Before saving a new role, look at the `order`
values already used by roles in its category and pick a value that
continues that category's own block (for example, one higher than the
largest `order` already used there), rather than leaving the template's
default of `0` in place. If you want to reorder roles within one category
without disturbing the others, change their `order` numbers by small
amounts relative to each other, staying inside that category's block,
and check the Contribute page afterward to confirm the category sections
still appear in the order you expect.

**No roles are listed at the moment.** While that is the case, the
Contribute page says so and the application form's role field is a plain
text box where applicants describe the role they want. The moment you
save a role file with `open: true`, the page lists it and the role field
turns into a menu of open roles (plus the open-ended option). You do not
need to change anything else for that switch to happen.

To retire a role that is no longer accepting applicants, **do not delete
its file.** Instead:

1. Open the role's file.
2. Set `open` to `false`.
3. Save the file. The role disappears from the Contribute page's listing
   and from the application form's role menu, but the file — and its
   history — stays in the repository, ready to be reopened later by
   setting `open` back to `true`.

## Task 9: Change the contact email address

**File:** `src/data/site.ts`

Sponsorship inquiries, the footer, and every article's contact line all
use one email address, kept in a single place so it only ever has to be
changed once.

1. Open `src/data/site.ts`.
2. Find the line starting with `email:` and replace the address between
   the quotation marks.
3. Save the file. Every page that shows the address updates on the next
   automatic rebuild.

## Task 10: Where form submissions arrive

The site has four forms: parts donations and parts grant requests (on
the Parts Redistribution page), manuscript requests (on the Research
page), and volunteer applications (on the Contribute page). All
submissions are collected by Netlify (the service that hosts the site)
and are not stored in the repository at all — there is no file to check.

To view them, or to set up an email notification whenever a form is
submitted, log in to the Netlify dashboard, open this site, and go to its
**Forms** section. Notification emails (who receives them, and for which
forms) are configured there as well. A developer can help set this up
the first time if you do not already have Netlify access.

## Task 11: Writing inside a post body

Everything below a file's frontmatter is written in Markdown, a way of
formatting plain text using a few punctuation characters instead of a
toolbar. Here is what is available:

- **Headings:** start a line with one or more `#` characters. `## A
  heading` makes a large heading; `### A smaller heading` makes a
  smaller one. Start with `##`, not `#` — the page's own title already
  uses a single `#` and every section inside your writing should be one
  level below it.

  **Headings belong in blog posts (Task 1), research entries (Task 6),
  product entries (Task 7), and volunteer roles (Task 8).** In those
  four, the site places your `##` sections correctly underneath the
  entry's own title. **Do not use `##` headings in an event body (Task
  5).** An event's title is the clickable row itself rather than a
  heading, so a heading inside the body would have nothing to sit under
  and would read, to someone navigating the page by heading, as a new
  top-level section of the Community page. Event bodies are short: write
  them as plain paragraphs, the way the existing event files do, or — if
  you need to break them up — use a bold label on its own line
  (`**By the numbers**`) with a list beneath it, the way the East Bay
  Robotics Camp event file does.
- **Lists:** start each line with `-` for a bulleted list, or `1.`,
  `2.`, `3.` for a numbered one.
- **Images:** upload the image file to a folder under `public/images/`
  (for example `public/images/research/`), then write
  `![a description of the image](/images/research/the-file-name.png)`.
  The text in the square brackets is read aloud to people using a screen
  reader, so describe what the image shows.
- **Tables:** write them using the Markdown table syntax shown here:

  ```
  | Column one | Column two |
  | --- | --- |
  | Row one, cell one | Row one, cell two |
  | Row two, cell one | Row two, cell two |
  ```

  **Always build tables this way — do not paste in a table copied from
  Word, Google Docs, or a webpage.** A pasted table usually carries
  hidden HTML formatting that looks fine on a computer screen but will
  not scroll properly on a phone; only a table written in Markdown
  syntax, like the example above, gets the site's automatic
  scroll-on-narrow-screens treatment. That treatment applies in blog
  posts, research entries, and product entries alike.

  To give a table a title, write a short paragraph starting with
  `Table 1.` (the number, then a period) on the line directly above it,
  with a blank line between the two. That paragraph becomes the table's
  caption, and screen readers announce it as the table's name. Number
  the tables in order within the one file.
- **Code:** wrap a short piece of code or a technical term in single
  backticks, like `` `this` ``. For a longer block of code, put three
  backticks on their own line before and after it.
- **Links:** write `[the text people click](the web address)` — for
  example, `[the Parts Redistribution page](/parts)`.
- **Quotes:** start a line with `>` to set it apart as a quotation.

If you are ever unsure how something will look, save your change with
`draft: true` set (for a blog post) and check the page before turning
`draft` off, or ask a developer to preview it with you.
