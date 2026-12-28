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
7. The logo shows only “estatebasics”, without the Property Guidance subtitle. You may replace it with a PNG/JPG/WebP logo. Music upload is optional. Provide your own authorised MP3, OGG, WAV or M4A file under 25 MiB; no music is bundled. Visitors explicitly choose Play music. Playback pauses when the page is hidden.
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


## Detailed connection editing

You have three different drag gestures:

1. **Drag the panorama:** hold an empty part of the photo and drag to look around. This also works while “Place a connection” is active. Looking around does not place a new connection. Release, then make a short click to place the marker.
2. **Drag a destination thumbnail (desktop):** from Rooms & positions, drag the photo of the room you want to enter onto its doorway, wall or floor in the current panorama. This creates a connection to the dragged room. You cannot drop the current room onto itself. On phones/tablets, use the destination selector and Place button instead; this avoids relying on desktop drag-and-drop.
3. **Drag an existing marker:** in the editor, hold a marker and drag it to its new position. Only the marker moves; the panorama does not rotate during this drag. The position saves when you release. Press Escape during the drag to restore its old position. Touch dragging works on the marker too.

### Choose and edit the connection appearance

- Before creating a marker, choose its **New marker icon** and **Place on** style. Choose Arrow, Chevron, Doorway, Location pin, Footsteps or Circle.
- **Wall · upright** keeps the icon upright. Place it on a wall or doorway.
- **Floor · flat** gives the icon a flatter perspective, like a floor navigation marker. Drag it onto the visible floor. The floor option styles a panorama overlay; it does not detect the floor or reconstruct a 3D surface.
- Click a marker, or its row under Doorway connections, to open **Selected connection**. In editing this selects the marker; visitor preview makes it navigate normally.
- Change its destination, icon, wall/floor style, size (24–72 px), or icon rotation (-180° to 180°). Rotation turns the symbol within the marker.
- Use the left/right and up/down degree fields for fine positioning. A negative up/down value moves below the horizon. You can position a floor marker by dragging rather than entering numbers.
- For keyboard positioning, focus a marker and press an arrow key for a 1° move, or Shift + arrow for a 5° move.
- In the editor, use the room list or directional clicks on empty photo areas to change rooms. Use **Preview tour** to test the visitor experience. The visitor can still click near a connected direction without hitting the marker exactly.
- Create the return connection separately in the destination room. A connection from Living room to Kitchen does not know which doorway position to use for Kitchen to Living room.

Older backups and tours still open. Connections without appearance settings use the upright arrow at the default size.

## How a link works on estatebasics.sg

If the tour files are published in your current website's `tours/` folder, the studio would be at:

`https://estatebasics.sg/tours/`

A **format example only, not a published property**, is:

`https://estatebasics.sg/tours/tour.html?tour=t-example-apartment`

- `estatebasics.sg` is your existing website domain; this option does not require another domain purchase.
- `/tours/tour.html` is the visitor viewer file.
- `?tour=t-example-apartment` selects that property's exported folder. Real properties created in the studio receive a unique `t-…` ID automatically; the example ID is only illustrative.
- For that example to work, the server would need `tours/properties/t-example-apartment/tour.json` and its `assets/` files, plus the shared viewer files.
- A locally saved draft, localhost preview or generated URL is not yet an online tour. Exporting downloads a ZIP; the files must then be uploaded and deployed before visitors can access them.
- You can keep editing a property and republish under the same ID, so its existing link stays the same. Creating a separate new property creates a different ID/link.

In **Link & embed**, use `https://estatebasics.sg/tours/` as the published website address. The app produces the actual URL for your selected property and offers two website options:

1. **Website button HTML:** add a “Take a 360° tour” link/button to a property page. It opens the tour separately. This is the simplest option for a visitor on a phone.
2. **Embed code:** paste the iframe into a page that accepts custom HTML to show the tour inside the existing property page.

The studio is published at https://estatebasics.sg/tours/. Each property still needs its own exported media uploaded before its client link works. Follow https://estatebasics.sg/tours/GETTING-STARTED.html for the exact upload steps. The current homepage is not modified by the tour editor.


## Arrange photos in the order your clients should see

Your import order does not have to be your tour order. In **Rooms & positions**:

1. Drag a photo thumbnail above or below another photo **within the list**. An insertion line shows where it will go. You can reorder the currently open photo too.
2. On a phone/tablet, hold the **⠿ handle** beside a photo and drag it to another position. On smaller screens the list runs horizontally. You can also use this handle with a mouse.
3. Keyboard option: Tab to a photo's **Reorder** handle and press Up or Down to move it one place.
4. The first photo becomes the tour entrance when you reorder. The room list in visitor preview follows your saved order. **Previous** and **Next** also follow this order, so clients can move through the sequence you chose.
5. Reordering stays saved when you reload and is included in website exports and backups. Doorway connections still link the same rooms by ID; reordering does not move their markers or change their destinations.

Drag **within the photo list** to reorder. Drag **from the list onto the panorama** to create a connection. Drag **the panorama itself** to look around. These are separate actions. The “Set as tour entrance” button now also moves that photo to the top of the list.

## Reuse your last marker style

New markers inherit your last-used **icon, wall/floor style, marker size, icon rotation and transparent-background setting**. This works for click placement and thumbnail drops onto the panorama.

- Set the controls under **New marker**, or edit an existing connection's appearance. Those choices become the style for the next marker.
- When you drag/reposition an existing marker, its appearance stays unchanged and becomes the style used for your next new marker.
- The app remembers this preference across rooms, properties and reloads in the same browser on this device. It does not automatically copy browser preferences to a different device. Every placed marker's individual settings are included in backup and website exports.
- **Transparent background · no circle** is enabled by default: the symbol stays visible with a subtle contrast shadow and no solid circular background. Floor perspective still applies. Turn it off if you prefer a filled circular marker.
- Changing the style for the next marker does not restyle all existing connections. Each existing marker can be selected and adjusted separately.

After editing the order or markers, export and publish again to update what clients see online. The property link stays the same.


## Online studio and publishing guide

Open https://estatebasics.sg/tours/ to edit online. For the full photo-to-client-link walkthrough, open https://estatebasics.sg/tours/GETTING-STARTED.html. Normal property updates only require uploading the exported `properties/` folder into the repository's existing `tours/` folder. Drafts stay in the current browser until explicitly exported and published.
