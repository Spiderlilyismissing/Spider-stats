# Spider Stats

Spider Stats is a free, fan-made VALORANT companion website. It uses plain HTML, CSS, and JavaScript, so GitHub Pages can host it without a server.

## Preview it on your computer

1. Install Python if it is not already available.
2. Open this folder in File Explorer. Click the folder address bar, type `powershell`, and press Enter.
3. Type `py run_app.py` and press Enter. If that does not work, try `python run_app.py`.
4. Keep the black window open while you use the preview at `http://127.0.0.1:8000`.

## Publish for free with GitHub Pages

1. Make a new **public** repository on GitHub. GitHub Pages on the free plan requires the repository to be public.
2. Put the contents of this folder into the repository. GitHub Desktop is the easiest way to upload this many image files: choose **Add an Existing Repository** if you already made one, or **Create a New Repository**, then publish it to GitHub.
3. On GitHub, open the repository's **Settings > Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/(root)`, then save.
5. Wait for GitHub Pages to publish and use the site link shown in Settings > Pages.
6. To update it later, make changes in this folder, commit them in GitHub Desktop, and push them to GitHub. GitHub Pages publishes the newest version from the same repository.

The repository and website are public, so people can see the source files. They cannot change your copy unless you give them write access. Do not add passwords, login cookies, or private keys to this repository.

## What is included

- Agent profiles, lore, abilities, and locally bundled portraits.
- Map guides, callouts, five-Agent example compositions with portraits, and an ability pin board for personal planning.
- Competitive basics and a match tracker: log result, map, agent, score, K/D/A, damage and RR, then see win rate, K/D, KDA, ADR, per-map and per-agent breakdowns, an RR trend chart, your recent form and a tilt check.
- Squad Lab on the Agents page: an agent roulette that respects your role filter, and a five-stack checker that flags missing roles.
- Backup and restore: one file holds your match log, collection checkmarks, wishlist and map pins, so you can move them to another device.
- Separate cosmetic collections for weapon skins, skin colour variants, gun buddies, sprays, Flex items, player cards, and bundles. Items can be checked off, starred for a wishlist, and filtered by skin tier. The inventory shows your collection by tier and an estimated locker value in VP.
- Patch summaries, Alpha and Omega lore, and a creator page.
- Installable-web-app support for compatible browsers.

## Notes

- Collection marks, wishlist, map pins, and match entries are stored in the current browser on the current device. They do not sync automatically or connect to a Riot account; use Backup in the match tracker to move them.
- Locker value is an estimate based on each skin's usual tier price, not your real spending.
- Each page has its own link (for example `#tracker`), so refreshing and the Back button keep you on the same page.
- Map ability pins are your own planning notes, not verified lineup instructions.
- Patch and game content must be reviewed and updated as VALORANT changes; the website does not update itself.
- This fan project is independent and not affiliated with or endorsed by Riot Games. Riot retains rights to its game names and imagery. Check current Riot policies before store distribution.
