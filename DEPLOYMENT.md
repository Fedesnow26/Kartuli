# Deployment plan

Kartuli builds as a static Vite app. One deployed output should contain the app, manifest, original icons, bundled fonts, service worker, and core learning content. The architecture requires no server, API keys, external accounts, or paid services for development or core use. The local production build is ready for validation. Public deployment requires separate approval.

## Build and validate

1. Use the existing checkout and the Node version pinned in the implementation. Install from the committed lockfile with `npm ci`.
2. Validate content from the source fixtures, run type checking and the test suite, and run `npm run build`. The project scripts are documented in the README. The production artifact is `dist/`.
3. Run `npm run preview` for production-build validation. Smoke-test lessons, deep links, backups, review persistence, and installation. Verify the app on Chrome/Android and Safari/iOS, accounting for browser-specific installation behavior. Confirm first-load caching, offline reload, old-to-new app shell updates, and persistence through an update. Localhost is a secure context for service-worker testing. Phone tests against a remote host need HTTPS.
4. Check assets, service-worker scope, manifest links, relative URLs, and deep links at the chosen hosting base. Hash routes keep navigation working with standard static file hosting. Use a fixed test origin when checking progress migration across versions.
5. Audit the production network requests. Study activities, progress, and microphone recordings must remain local, including when a device has a speech voice available. Confirm that voice selection is limited to local Georgian voices and asset downloads are explicit when offered.

## Hosting suitability

Evaluate a static hosting target after the user approves deployment and confirms access expectations. An existing host with HTTPS and a static file directory is sufficient. Verify the current access controls, pricing, storage and bandwidth limits of any free tier first. Source-repository visibility and site visibility are separate settings. Review which curriculum and source files can be distributed. Keep private source material and backup files out of the public output unless distribution has been explicitly approved.

On an approved host, configure the base path if the site will live below the origin root, deploy `dist/` as one release, and perform a fresh application install and update smoke test at the approved URL. Retain the previous validated artifact for rollback. Serve the HTML, service worker, and manifest with revalidation, and cache fingerprinted assets based on their hashes. Send the proper JavaScript, JSON, font, and media MIME types. Keep HTTPS enabled, protect the intended audience with host controls when required, and set a content security policy appropriate for local static assets and Blob playback if supported by the host. Record release, content, and schema versions.

## Data and rollback

Progress and recordings remain attached to their browser origin. Export progress before changing origin or migrating an installed app. Standard backups contain progress. Saved recordings remain stored on the original origin until the learner moves or deletes them through a supported flow.

A static rollback restores assets. It does not roll back a browser database migration. Verify one-version rollback compatibility during release testing and keep a validated export path for schema changes. Clear only test-run browser data during validation. Document host incident and recovery steps after the platform is selected.

## Approval

The product scope and visual direction have approval. A public deployment, a new external account, and any spending each require express approval. An approved service preview during development can support user review without committing to a production host.
