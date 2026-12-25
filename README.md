# M Eduworld

[maruty-eduworld.in](https://maruty-eduworld.in/) · Your study desk in one place.

This repository contains the static site and browser app served by GitHub Pages.
The public pages, app entry points and service workers stay at the repository root.
There is no frontend build step.

## Run locally

From a checkout with Python 3.10 or newer, run

```sh
python3 tools/check_site.py
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local homepage](http://127.0.0.1:8000/). Use a separate browser profile
for local tests so that offline caches start clean. Some features need an allowed
authentication domain and remote services. A local server can still reach live
services. Use test doubles for accounts, reviews and admin changes.

## Find a feature

| Location | Contents |
| --- | --- |
| `index.html`, `src/home/`, `assets/home/` | Listing, previews, installation and public reviews |
| `folio-app.html`, `src/app/` | App navigation, classrooms, subjects and preferences |
| `account.html`, `src/account/` | Sign-in, profile, account access and usage settings |
| `admin.html`, `src/admin/` | Admin interface, analytics and review ordering |
| `catalogue.html`, `src/library/` | Courses, institutions, boards, exams and books |
| `src/dashboard/`, `src/study/` | Dashboard panels, study room and games |
| `src/reader/`, `vendor/` | PDF viewer, annotations, downloads and vendored PDF.js |
| `src/shared/` | Boot, routing, theme, release settings and sharing |
| `src/legacy/` | Scripts and styles used by standalone pages |
| `maintenance.html`, `maintenance-sw.js`, `src/maintenance/` | Maintenance page and recovery assets |
| `assets/` | Illustrations, campus images, local study PDFs and attribution |
| `firebase/` | Database rules maintained separately from the Pages deployment |

## Change files safely

- Keep HTML routes, the manifest and service worker registration paths stable.
  Module imports and `new URL(path, import.meta.url)` resolve from the module.
  Paths assigned to browser elements resolve from their HTML document.
- Before deleting a file, check generated paths as well as literal references.
  The library builds paths for course illustrations and campus images, and the
  reader maps resource IDs to PDF names. Preserve source credits and licenses.
- Update `SHELL` and bump the app cache version in `sw.js` for offline changes.
  Keep the reader's downloaded content and user storage separate from the app cache.
- Stage intended changes and run `python3 tools/check_site.py` and
  `git diff --cached --check`. The checker compares tracked files by content
  and validates local links, imports, catalogue paths and offline resources.
  It does not contact external services.
- Check mobile and desktop views, direct app links, the reader and the Admin
  interface. Test an upgrade from the previous service worker and reload offline.
- Changes to `main` publish through GitHub Pages. Review the diff before pushing.
  Keep credentials, personal data and test exports out of this public repository.
