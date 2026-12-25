# District images - do not delete

65 AI-generated district images, restored 2026-12-25
from commit 2265290^.

- When a district is selected, request only that district's one image.
- Do not add all district images to the service worker precache.
  Keep only the existing eight district-image entries in LAZY_ASSETS.
- Android bundles only those eight selected images; other district
  images load online from https://quranix.github.io/. Web/PWA uses
  the repository-relative image path.
- The same eight images are used for division fallback and are
  available offline through the existing lazy cache / Android bundle.
- Offline or failed image loads keep the hero pattern and show no
  AI label. Show the label only after the image loads successfully.
- Online district image requests silently respect Data Saver and
  Download Manager network settings; never show a permission popup
  from the prayer hero.
