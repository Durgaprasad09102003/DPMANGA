# DP Manga

Next.js App Router site for browsing stories, reading PDF volumes and managing releases.

## Local setup

Use Node.js 22, run `npm ci`, then create an untracked `.env.local` with these settings.

```dotenv
MONGODB_URI=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
ADMIN_USERNAME=
ADMIN_PASSWORD=
SESSION_SECRET=
B2_ENDPOINT=
B2_BUCKET_NAME=
B2_KEY_ID=
B2_APPLICATION_KEY=
```

Generate SESSION_SECRET with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Use fresh credentials if a previous build included public admin variables. Production sessions require HTTPS. MongoDB uses the dpmanga database.

Run `npm run dev` and open http://localhost:3000. Run `npm run lint` and `npm run build` before deploying.

## Project map

| Change | Start here |
| --- | --- |
| Homepage and the three latest releases | [Index](src/app/page.js), [featured volume](src/app/_components/FeaturedVolume.jsx), [archive](src/app/_components/Archive.jsx) |
| Navigation and theme | [Navigation](src/components/Navigation.jsx), [layout](src/app/layout.js), [global styles](src/app/globals.css) |
| Manga search, status filter and reading | [Library](src/app/manga/Library.jsx), [volumes](src/app/manga/%5BstoryId%5D/Volumes.jsx), [reader](src/components/reader/PdfReader.jsx) |
| Author profile, work credits and contact links | [Profile](src/app/author/page.jsx), [Works](src/app/author/Works.jsx), [contact links](src/app/author/ContactLinks.jsx) |
| Story and volume management | [Dashboard](src/app/upload/_components/Dashboard.jsx), [story panel](src/app/upload/_components/StoryPanel.jsx), [editor](src/app/upload/_components/Editor.jsx) |
| Database queries and validation | [Catalog](src/server/catalog/queries.js), [recent releases](src/server/catalog/releases.js), [story fields](src/server/catalog/storyFields.mjs) |
| Cover and PDF storage | [Cloudinary](src/server/storage/cloudinary.js), [Backblaze](src/server/storage/b2.js), [PDF route](src/app/api/volume/%5Bid%5D/pdf/route.js) |

### Folder responsibilities

- **src/app** defines public routes. Route-specific components stay with their page. The API handlers live in `src/app/api`.
- **src/components** holds shared interface elements. The dashboard and public volume list share the PDF reader.
- **src/server** groups authentication, MongoDB models, catalog operations and storage clients. Keep credential access in server code.
- **tests** contains isolated Node tests. Run `npm test`, `npm run lint` and `npm run build` before deploying.
- **public** holds static assets. Next.js copies the JPEG 2000 decoder from the installed PDF.js package during development and builds. The generated files under `public/pdfjs/wasm` are ignored by Git.
- **examples** preserves the original reader experiment outside the public routes.

### Data flow

A story has a public code such as `ST001` and a MongoDB `_id`. The volume's `storyId` stores the MongoDB reference. A volume code such as `V01` belongs to a single story. The library orders volumes numerically, while the homepage orders releases across all stories by creation time. The Works section matches the author credit DURGA PRASAD PILLI, ignoring capitalization and extra whitespace.

Admin sessions use a signed, HTTP-only cookie. The client requests an upload URL, sends the PDF to B2, then sends the temporary key, cover and text fields to the volume API. The server validates the upload and saves new media references before cleaning up old files. The reader requests byte ranges through the site. Its last page is stored in the browser for each volume.

## Configure storage

1. Create a private Backblaze B2 bucket. Set B2_BUCKET_NAME to its name and B2_ENDPOINT to its S3 endpoint (for example s3.us-west-004.backblazeb2.com). The app derives the region from the endpoint.
2. Create a bucket-scoped Read and Write application key that permits reading, writing and deleting files. Copy keyID into B2_KEY_ID and applicationKey into B2_APPLICATION_KEY. Keep these server-side and restart Next.js.
3. Configure S3 CORS using [b2-cors.json](./b2-cors.json) as the AWS CLI put-bucket-cors configuration. Add your production origin to AllowedOrigins before deploying. Configure lifecycle rules for abandoned pending/ uploads and hidden old versions. Keep current manga/ files.
4. Sign in at /upload and add a volume. Test View PDF, moving to page two, and reopening the reader. If uploads fail, verify your bucket name, token scope and CORS origins.

Cloudinary stores covers at `manga/ST001/V01/covers/cover-<uuid>.jpg` (extension depends on the image). B2 stores PDFs at `manga/ST001/V01/pdfs/<uuid>.pdf`. Stable IDs survive title changes. Each replacement gets a unique name. Cleanup of replaced and deleted files is best effort.

The browser uploads a PDF up to 4 GiB directly to a temporary B2 key with a signed PUT. Saving validates the PDF header and copies it within B2. Allow temporary extra space for both copies. MongoDB stores an internal b2:// reference in pdfUrl. The volume route obtains a signed GET link server-side and streams the requested bytes to the browser. Anyone who can view a published volume can read its PDF. Old Cloudinary PDFs continue through the existing server route. Use Edit to replace a legacy PDF with a B2 upload. The old file is removed after saving, so keep an independent backup.

B2 cleanup uses ordinary deletes. Hidden versions may still count toward storage until a bucket lifecycle rule removes them. Check the bucket after a cleanup error.
