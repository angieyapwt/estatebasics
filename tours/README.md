# Estate Basics Tour Studio

A personal 360° property-tour editor and static viewer. No subscription, account system, database server, analytics, or paid API is required. Your stitched panoramas provide viewpoints; this is not a reconstructed 3D model.

## Start on this Windows computer

1. Unzip the complete project folder if necessary.
2. Double-click **START-TOUR.cmd**. This uses Python 3, which is available on the computer used to build this project.
3. The studio opens at **http://127.0.0.1:4173/**. Keep the small server window open while editing.
4. Use the same browser and this same address for your drafts. `localhost`, `127.0.0.1`, a different port, and an online address have separate browser storage.

You can also host these files and use the editor online. Opening index.html by double-clicking the HTML file is not supported: browsers restrict image and module loading from file URLs.

## Make your first property tour

1. Choose **New property**, give it a name, and add full 360° JPG, PNG or WebP panoramas. Full panoramas should be 2:1, for example 8000 × 4000 pixels. Importing 10–25 photos per property is supported.
2. Choose a photo from the room list and rename it, such as “Living room — near entrance”. Multiple camera positions in the same room can have separate names.
3. Drag to your preferred starting direction, adjust zoom, and choose **Save current starting view**. This saves direction, vertical view and zoom for that photo. Choose **Set as tour entrance** on the photo where the tour should begin.
4. Adjust **Horizon tilt** to remove sideways tilt. Use **Horizon pitch** for forward/backward levelling. Brightness and contrast are preview/export settings; your source files on disk stay unchanged. Reset restores neutral adjustments.
5. Under **Doorway connections**, choose a destination, press **Place a connection**, then click that destination’s doorway in the current panorama. The marker and surrounding direction can now lead there. Go to the destination and add its return connection separately.
6. In **Branding, music & transitions**, choose instant switching or a crossfade. You can hide visitor markers while keeping directional navigation. Increase click tolerance if doorways are difficult to select; reduce it if nearby doorways compete. The nearest connected direction wins. A click in an unconnected direction stays in the current photo.
7. The Estate Basics wordmark follows your existing estatebasics.sg branding. You may replace it with a PNG/JPG/WebP logo. Music upload is optional. Provide your own authorised MP3, OGG, WAV or M4A file under 25 MiB; no music is bundled. Visitors explicitly choose Play music. Playback pauses when the page is hidden.
8. Choose **Preview tour**. A visitor view opens with the entrance, room buttons, branding, fullscreen and any music. Drag to look and click toward a connected doorway to move. Every entry to a photo uses its saved starting view. Keyboard users can Tab to room buttons and visible doorway markers, then press Enter.
9. Return to **Properties** and choose **Back up all**. Store this backup ZIP somewhere you can find it. Backups contain the optimised tour photos, all settings, custom logos and audio. Keep your original high-resolution photos separately.
10. Choose **Export tour** for the current property, or **Export website** for all properties with photos. The ZIP contains the viewer, editor, media and stable tour IDs. Export is a download, not an upload.

## Photo quality and speed

The default imports tour copies up to **4096 × 2048** pixels for mobile compatibility. Choose **8192 px** before importing if you prefer more detail; older devices may not support textures that large. Existing imported copies do not change when this setting changes. Keep original panoramas on disk and reimport if you want a different size. Source files are never overwritten. Large JPGs are not all downloaded when a public tour opens; the viewer loads the selected scene on demand. Crossfades cannot guarantee instant loading on slow connections.

The illustrated practice apartment is a navigation aid, not photography of a real property. Delete it before exporting if you only want your real properties on your website.

## Free publishing with GitHub

For personal use, GitHub Pages is one hosting option, subject to GitHub’s current terms and limits. Cloudflare Pages’ free static hosting is another option. The studio needs no paid plan. A custom domain is optional and generally has a registration cost; use the host’s included address to stay free.

### Option A: Add to your existing Estate Basics site

The GitHub project **angieyapwt/estatebasics** already contains your website. Keep its current root files unchanged.

1. Export the website ZIP and unzip it.
2. Put its contents in a **tours/** folder in the repository. The result should include `tours/index.html`, `tours/tour.html`, `tours/vendor/`, and `tours/properties/`.
3. Commit/upload those files through GitHub. If working through a pull request, merge the reviewed change to the branch used by your site. Wait for the site deployment to finish.
4. If your current domain serves this repository, the editor address will be `https://estatebasics.sg/tours/`. A property link is `https://estatebasics.sg/tours/tour.html?tour=t-YOUR-PROPERTY-ID`.
5. In **Link & embed**, enter `https://estatebasics.sg/tours/`, then copy the generated link or iframe code. A link works only after that property’s exported files have been published.

Your online editor will initially have no local drafts: the editor does not automatically load public tours as editable drafts. Use **Import backup** to bring your local drafts into the hosted editor. Each visitor’s browser has its own separate editor storage; visitors cannot change published files using the editor.

### Option B: A separate free site

1. Create a GitHub repository such as `estatebasics-tours` and upload the unzipped website contents at its root. Do not upload only the ZIP.
2. For GitHub Pages, open repository Settings → Pages and choose the publishing branch/folder. Use the address GitHub provides, for example `https://YOUR-USERNAME.github.io/estatebasics-tours/`.
3. Alternatively, connect the repository to Cloudflare Pages’ free plan. For this static project there is no framework or build step; publish the folder containing `index.html`. Use the provided `https://YOUR-PROJECT.pages.dev/` address.
4. Put that address into **Link & embed**. The property IDs remain unchanged when you rename rooms or update photos, so existing links stay stable when you republish the same property.

Cloudflare Pages currently limits each asset to 25 MiB and free sites to 20,000 files and 500 builds/month. The editor rejects oversized uploaded audio/logo files and checks exported assets. Do not enable paid storage, functions or add-ons for this static setup. Hosts may change their free-plan terms; check before adopting a new service. Your own ChatGPT/account usage is separate from tour hosting.

### Update a published property

Edit the draft in the browser where you saved it, back it up, export again, and upload the changed files to the same site/folder. Uploading only a property export adds/updates that property; avoid deleting other properties’ folders. Export website includes all current nonempty drafts. Deleting a draft from browser storage does not delete its online copy. To withdraw a public property, remove its `properties/t-ID/` folder from your published repository and redeploy; an old link then shows an unavailable-tour message.

## PropertyGuru Singapore

This project provides a normal HTTPS tour link and standard iframe embed code. Try AgentNet’s Media / Virtual Tour controls in your listing editor and preview the result before publishing. PropertyGuru’s older official guide documents embedding media, but current acceptance of a custom-hosted tour and account-specific availability have **not** been verified. The studio cannot override a portal’s allowed-provider list or embed policy. If custom embedding is unavailable, use the tour URL wherever your account permits external links. PropertyGuru account or listing charges are separate from this free tool. No PropertyGuru integration or paid service has been purchased.

## Saving, backups and privacy

- Drafts and media are in IndexedDB on the current browser/device. There is no automatic cloud sync. Browser data clearing, private browsing and storage eviction can remove drafts. Download backups regularly and keep originals.
- Importing a backup restores its properties and media; it asks before replacing an existing draft with the same ID. Unrelated drafts remain.
- Website exports include public-viewable photos, branding and music. Treat all published files as public. An unguessable ID is not access control.
- No analytics, cookies for tracking, external fonts, paid dependencies or runtime CDN calls are included. The Pannellum viewer and ZIP library are included locally.
- When previewing or publishing, ensure you are comfortable sharing the property photos.

## Project files and licences

`index.html` / `app.js`: editor. `tour.html` / `tour.js`: visitor view. `viewer.js`: Pannellum adapter and directional clicks. `store.js`: local draft/media storage. `core.js`: data validation and navigation. `export.js`: website and backup ZIPs. `demo/`: illustrated practice scenes. `properties/`: created by website export.

Pannellum 2.5.7 and JSZip 3.10.1 are distributed under their MIT licences, included in `vendor/`. The Estate Basics wordmark styling and favicon come from the user’s Estate Basics repository. Keep vendor licence notices with redistributed copies.

Reference documentation:
- https://pannellum.org/documentation/reference/
- https://pannellum.org/documentation/api/
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- https://developers.cloudflare.com/pages/framework-guides/deploy-anything/
- https://developers.cloudflare.com/pages/platform/limits/
- https://media.propertyguru.com.sg/pdf/agent_welcome_guide.pdf
