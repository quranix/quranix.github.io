# District images - do not delete

65 AI-generated district images, restored 2026-12-25
from commit 2265290^.

- Load only one image on demand when a district is selected.
- Do not add these files to the service worker precache.
- Do not bundle them in Android. scripts/prepare-android-web.mjs
  already removes data/districts from the Android output.
- Offline fallback is the pattern design.
- Division images in assets/images/divisions/ are separate
  and are precached. These district images are not duplicates.
