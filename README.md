# WonderBrain v3.1

A little universe of connected ideas. WonderBrain is an installable learning app hosted on GitHub Pages: choose a question and see where it leads. The core learning experience also works by opening the self-contained `index.html` file.

## Explore

- **94 discoveries across 19 subjects**: science, Earth science, astronomy, astrophysics, quantum physics, math, chemistry, linguistics, linguistic typology, history, archaeology, biology, cell biology, immune biology, ecology, sharks, Tolkien lore, D&D lore, and mythology.
- **1,692 rabbit-hole connections** (18 per discovery), a guided **12-stop rabbit hole** from every topic, plus full-text search, four discovery areas, and subject filters.
- A **Linguistic typology** subject with 29 discoveries on how languages organize morphology, phonology, phonetics, syntax and morphosyntax, semantics, and prosody. It surveys under-documented languages from around the world—Taa, Hadza and Sandawe, Ubykh, Archi, Yélî Dnye, Pirahã, Hup, Ainu, Burushaski, Kusunda, Ket, Yuchi, Basque, Dyirbal and Warlpiri—plus nine Mapudungun discoveries drawn from research on its verb, associated motion, intonational plateaus, and contact with Spanish.
- A dedicated **Shark Lab** with 14 source-linked deep dives and six quick facts, grouped into senses and survival, extraordinary species, and life and conservation.
- A bright, lively home with sunlit colors, sticker-style cards, rainbow card art, featured discoveries, clear pathways, and a brain/orbit/spark visual identity.
- Original introductions, a thought experiment or activity, and further-reading sources for every discovery.
- Six **guided paths** with 37 hand-picked stops: how languages change, the stuff things are made of, sharks beyond the teeth, how we read the past, how your body builds a defense, and building an imagined world. Every stop gives a reason, completed stops are marked from your explored topics, and each stop ends with a link to the next stop. WonderBrain saves your place in each path. Every path ends with a short activity you can mark done, then shows a clear finished state.
- A saved collection and exploration progress kept in the current browser, plus a **Continue** card that remembers your last discovery and a **Next unseen** button that moves to the next unread topic.
- **Today’s idea and Fact of the day** form one daily flow. On the first open each day, a **Fact of the day** dialog shows today’s discovery and offers **Pursue it further** to open the full discovery or **Not now** to close. Pursuing it marks the reading part of today’s small goal done. The home **Today’s idea** card remains after the dialog closes: it offers **Pursue today’s idea** if the idea is still unread, then **Answer today’s quiz** once the idea is read. The goal is to read the idea and answer one quiz question, resets each day, and needs no account or tracking.
- Settings has a **Daily fact notifications** option: when your browser allows notifications, today’s fact also appears as a phone or computer notification. On installed Chrome or Edge apps, the browser may check in the background and send it before you open the app. Timing and support vary by browser and device. Notifications need no account or server, and no fact data leaves your device.
- Five untimed games: **Curiosity quiz**, **Connection match**, **Time traveler**, **Element lab**, and **Sindarin study**. The Sindarin study game teaches Elvish words, plurals, soft mutation and attested phrases with a quick-reference guide. Each game saves its best result on this device. The quiz and Sindarin study also save missed questions so **Practice missed** can bring them back; **Review saved** draws a quiz round from saved topics.
- **Read aloud** on discoveries uses the browser’s built-in speech voice when one is available. While it reads, WonderBrain highlights the current paragraph and scrolls to keep it in view. You can pause, resume, or stop, and Settings lets you pick a voice and reading speed. WonderBrain also remembers the last paragraph reached in each discovery, resumes there when you reopen it, and offers a **Back to top** button. Voice availability depends on the browser and device; some devices may not support pause.
- **Export my progress**, **Import backup**, **Share backup**, and **Transfer progress** buttons in Settings that save saved topics, explored topics, display, read-aloud, and notification settings, game best results, missed questions, reading places, path progress, today’s goal, and the backup reminder dates to a backup file or shareable text and restore them later. **Share backup** opens your phone’s share sheet when available or copies the backup text. **Transfer progress** shows the backup text to share or copy on one device and a paste box to merge or restore it on another phone, browser, or the installed app. **Merge progress** adds pasted progress to what is already on that device without removing anything; **Restore progress** replaces it. A **gentle backup reminder** on the home page appears when you have progress and no backup from the last 14 days (or after 3 days if you never exported), with **Export my progress**, **Share backup**, and **Remind me later** to hide it for 7 days. It needs no account and sends nothing.
- A **Copy link** button on every discovery, and an **Explore this discovery** link after each quiz answer.
- Source links that show the website and the page date when the source provides one. A weekly check looks for broken links.
- Keyboard controls, light/dark/device appearance, three text sizes, higher contrast, roomier reading, and reduced motion controls.
- App installation support with WonderBrain icons, a separate app window, and offline access after a complete first online visit.

The discovery areas are **Cosmos & matter**, **Life & oceans**, **Language & time**, and **Imagined worlds**. The library begins with a varied selection of twelve discoveries; **Show more discoveries** reveals the rest. Original discovery IDs and saved collections remain compatible. Shark stories also connect back into the wider library.

The unfinished `preview-v4.html` prototype is retired. It now redirects to the main app and asks search engines not to list it.

Fictional worlds are identified in the app. D&D rules references specify the 2024 rules where relevant; details can differ by edition and setting. WonderBrain is an independent project and is not affiliated with Tolkien's estate or the publishers of Dungeons & Dragons.

## Run it

Open `index.html` in a current browser. Everything needed for the app is in that one file: no installation, account, API key, external font, or build step. A downloaded copy also works without internet; further-reading links need a connection. For a phone or a shareable URL, use GitHub Pages.

## Install on your phone

Open [WonderBrain](https://brogers36.github.io/WonderBrainApp/) in your phone's browser after the GitHub Pages deployment completes. The **Install** button beside the display settings opens installation help. The dialog shows the steps for your phone and lets you switch between iPhone/iPad and Android. When the browser offers an installation prompt, the dialog also includes an **Install WonderBrain** button.

**Android:** Use Chrome, open the browser's **⋮** menu, and choose **Install app**. Depending on Chrome's version, that choice may be under **Add to Home screen** or **Install and create shortcut**. Select the **Install** option when available. A compatible Chrome/Android installation uses WonderBrain's own icon and opens a separate app window. After the installed app appears, remove any older website shortcut with the Chrome badge.

The final installation type depends on the phone and browser. Chrome on devices with Google Mobile Services can install a WebAPK; if that service is unavailable or a browser only supports shortcuts, an icon can still carry the browser badge. If **Install** has not appeared yet, keep the page open for a moment, explore a discovery, and check the menu again. The app cannot force the phone to remove its browser badge.

**iPhone/iPad:** In Safari use **Share → Add to Home Screen**, enable **Open as Web App** if shown, then **Add**.

**Offline:** After the installation-help dialog says **Ready for offline exploring**, the library and all five games can open without an internet connection. External sources require internet. The app saves its small set of local files in this browser's cache. Browsers can reclaim cached files; reconnect and open the app to restore them. Saved discoveries and settings remain in local storage and are separate from the offline cache. Storage is specific to a browser or installed-app context, so a new context may begin with an empty collection.

**Updates:** Requested changes made in this chat are tested and published to `main`; GitHub Pages deploys that branch automatically. Installed copies check for current content when opened online. They also check for newer offline files when the app resumes, the connection returns, and periodically while the app is visible. A complete newer offline copy activates without interrupting a game or an open discovery. Reopen or reload to display the newest content; no reinstall is needed for app-content updates. Offline devices keep the last complete saved copy. Hosting propagation and browser scheduling can affect when an update arrives.

**Daily fact notifications:** Turn on **Daily fact notifications** in Settings and allow notifications when your browser asks. WonderBrain then shows today’s fact as a notification when it publishes the daily fact. On installed Chrome or Edge apps, the browser may also run a background check about once a day and show the notification before you open the app. That background check needs browser engagement and is controlled by the browser, so its timing is not guaranteed. Firefox and Safari do not offer background app checks, so on those browsers today’s fact notification appears when you open the app. On iPhone and iPad, add WonderBrain to your Home Screen first; notifications are not available in a regular Safari tab. Turning notifications off stops them, closes today’s notification, and removes the stored fact list.

The application manifest, `sw.js`, and `icons/` are needed for hosted installation/offline support. Keep them next to `index.html` when publishing. Relative URLs keep the app confined to the repository's own GitHub Pages path; it does not control other projects on the same account.

[Google's PWA installation guide](https://web.dev/learn/pwa/installation) · [Chrome installability criteria](https://web.dev/articles/install-criteria)

## Publish with GitHub Pages

1. Open [this repository's Pages settings](https://github.com/brogers36/WonderBrainApp/settings/pages).
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Select **main** and **/(root)**, then click **Save**.
4. Wait for the Pages deployment to finish. Check the repository's **Actions** tab if GitHub reports a deployment problem.
5. Open **https://brogers36.github.io/WonderBrainApp/**.

The URL becomes available after Pages has been enabled and deployed successfully. The `.nojekyll` file keeps this simple HTML app from needing Jekyll processing. Later commits to `main` will update the site when branch publishing is configured.

[GitHub's publishing-source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Your data

WonderBrain sends no analytics and uses no external scripts. Bookmarks, explored discoveries, display, read-aloud, and notification settings, game best results, missed questions, reading places, path progress, the daily goal and fact-of-the-day state, and backup reminder dates are stored under `wonderbrain-v3.1` in browser local storage. They do not sync across devices. Clearing site data removes them. If storage is blocked, the app still works for the current visit and reports that progress may not persist. Read aloud uses the browser’s built-in speech voice; the voice and whether it works offline depend on the browser and device. The offline cache contains this app's HTML, manifest, and icons; when daily fact notifications are on, a small local fact list is also kept in cache storage for background checks. External reading sources are not cached. Following a source link visits the external source's website. Daily fact notifications are created on your device. WonderBrain uses no push server, sends no fact data, and needs no account for notifications.

To move or protect progress, open Settings and choose **Export my progress** or **Share backup**, or use a button in the gentle home-page reminder. **Export my progress** downloads a backup file named `wonderbrain-backup-YYYY-MM-DD.json` with your saved topics, explored topics, last discovery, display, read-aloud, and notification settings, game best results, missed questions, reading places, path progress, backup reminder dates, today’s goal, and fact-of-the-day state. **Share backup** opens your phone’s share sheet with the same backup text, or copies the text when sharing is not available. The home-page reminder appears when you have progress to protect and your last backup is at least 14 days old, or 3 days after your first progress if you have never made one. **Remind me later** hides it for 7 days, and a successful export, share, copy, or restore resets it. The reminder runs only inside the app. It needs no account, sends nothing, and uses no notifications. To move progress between phones, browsers, or the installed app, choose **Transfer progress**. On the first device, share or copy the backup text. Send it to the other device with any app you choose, paste it into the **On the other device** box there, and choose **Merge progress** to add it to what is already on that device or **Restore progress** to replace it. **Merge progress** keeps your display, read-aloud, and notification settings on the device and combines saved topics, explored topics, game best results and missed questions, reading places, path progress, and today’s goal. To restore from a backup file instead, choose **Import backup**; a backup file replaces progress as before. WonderBrain checks the file or text first: a damaged or unrelated one changes nothing. A valid replace or full backup replaces the saved topics, explored topics, display, read-aloud, and notification settings, game results, reading places, path progress, daily goal, and fact-of-the-day state on that device, so make a backup first if you want to keep it. Older save files without the newest fields are still accepted. Backup files and text stay on your devices or in the app you send them with; WonderBrain uploads nothing.

## About this release

Version 3.1 was rebuilt as a self-contained app because the earlier chat's downloadable files were unavailable. The destination repository was inspected before publishing and was empty; no previous repository files were replaced. All factual entries include links for further study. Summaries are introductions, and the source material provides fuller context.

## Checks

Run the release checks before publishing:

```sh
node scripts/check-release.cjs
node scripts/check-release.cjs --links
```

The first command checks the discovery data, unique IDs, at least 15 rabbit-hole links per discovery (18 each), subject families, manifest identity, local icons, inline script syntax, and the generated service-worker revision. It needs no internet connection. The second command checks every external source link; sites that block automated checks are reported as warnings. GitHub Actions runs the static checks on pushes to `main` and pull requests. It runs the source link check every Monday and on demand from the Actions tab.

## Editing

The HTML includes its own styles and scripts. `KNOWLEDGE` holds the discovery entries. Each entry has an ID, subject, title, hook, explanatory paragraphs, activity, 18 related discovery IDs, and source links. A source link may also include a page `date`. `GUIDED_PATHS` holds the ordered path steps, reasons, and end activities. Preserve IDs to keep existing bookmarks, shared discovery links, and saved path progress working. Test search, article links, guided paths, the joined Today’s idea and Fact of the day flow (first-open dialog, pursuing to complete the reading goal, the home card’s read and quiz steps, and once-a-day behavior), daily fact notifications (permission, enable and disable, duplicate prevention, and background checks), all five games and saved results, missed-question and saved review rounds, read aloud (voice, speed, pause, paragraph highlight, and follow), reading resume, backup import and export, backup sharing and copying, transfer by pasted text (merging and replacing), the backup reminder and snooze, display settings, and a narrow phone layout after changing the file.

After editing hosted app files, run `node scripts/prepare-release.cjs` from the repository root and commit the generated `sw.js` with the changed files. The script derives the offline-cache revision from the actual app content, including its icons and service-worker code, so a release does not depend on someone remembering to change a version number. The same inputs produce the same revision. See `AGENTS.md` for the standing publishing preference and verification requirements.
