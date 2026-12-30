# EstateBasics property tour viewer

Open the property-specific link supplied with a listing to view a tour. The management editor runs on the owner's computer, not on the public website. Publishing requires authorized GitHub access.

Public tours use `tour.html?tour=t-PROPERTY-ID` and load their media from `properties/t-PROPERTY-ID/`. Existing property links remain public. The backup-only `migrate.html` page lets an owner retrieve drafts from their own browser that were created before the editor moved to the local app.

No paid service, account database, tracking or public publishing credential is included. Pannellum's MIT licence is included in vendor/.

Tours use the owner's supplied background track by default unless that property disables music. Visitors can play, mute and unmute it; browser autoplay rules may require a first tap. Doorway markers show only icons, with accessible destination names. Saved GitHub and Bitly connections belong only to the private Windows editor and are not included here.

Room transitions retain the previous photo until the destination loads, then apply the selected crossfade. The loading panel is limited to the first photo; errors remain visible.

The viewer supports per-photo brightness, contrast, saturation and colour/hue. Object edits are baked into the active panorama by the private editor. Private restore copies and their references are omitted from public exports.
