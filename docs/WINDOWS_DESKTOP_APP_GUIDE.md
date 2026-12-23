# Quranix Windows Desktop App Guide

**Status:** Planning guide  
**Target:** Windows 10/11 (64-bit)  
**Web baseline:** Quranix v2.0.372  
**Preferred approach:** Reuse the existing Quranix web application inside a Tauri desktop shell. Keep Electron as a fallback if compatibility testing exposes blockers.

## 1. লক্ষ্য ও scope

Windows edition-এর লক্ষ্য হলো বর্তমান Quranix-এর মূল অভিজ্ঞতা desktop-এ দেওয়া:

- সম্পূর্ণ কুরআন ও বাংলা অনুবাদ offline-এ পড়া
- সূরা/আয়াত navigation ও বিদ্যমান search
- Theme এবং user settings সংরক্ষণ
- Internet ছাড়াই launch ও core feature ব্যবহার
- Windows installer, Start Menu shortcut এবং clean uninstall
- Versioned update ও যাচাইযোগ্য release artifact

প্রথম release-এ নতুন feature যোগ করার চেয়ে বর্তমান stable feature নির্ভরযোগ্যভাবে চালানো অগ্রাধিকার। Android-only feature Windows-এ অকারণে বহন করা যাবে না।

## 2. Packaging: কোন ফাইল বানাব

| Artifact | ব্যবহার | অগ্রাধিকার |
|---|---|---|
| `Quranix-Setup-vX.Y.Z.exe` | সাধারণ ব্যবহারকারীর wizard-based installer | P1 |
| `Quranix-vX.Y.Z.msi` | Windows Installer / IT deployment | P2 |
| `Quranix-Portable-vX.Y.Z.exe` | install ছাড়াই চালানোর package | P2 |

MSI installer; portable app নয়। Setup EXE সাধারণত NSIS-এর মতো installer wrapper হতে পারে। Tauri Windows bundle-এ NSIS ও MSI target সমর্থন করে। Portable executable-এর packaging behavior আলাদা করে পরীক্ষা করতে হবে; installer-কে প্রথম release-এর প্রধান deliverable ধরা হবে।

## 3. Tauri বনাম Electron

### Tauri — প্রথম পছন্দ

সুবিধা:
- Windows WebView2 ব্যবহার করে; Electron-এর তুলনায় package সাধারণত ছোট।
- Rust backend ও সীমিত command interface রাখা যায়।
- বিদ্যমান HTML/CSS/JavaScript UI পুনর্ব্যবহার করা যায়।

যাচাই:
- WebView2 Runtime availability ও installer behavior
- service worker, storage এবং browser API compatibility
- Capacitor-dependent code-এর বিকল্প
- Rust এবং Visual Studio C++ Build Tools setup

### Electron — fallback

সুবিধা:
- Chromium runtime app-এর সঙ্গে bundled থাকে; browser environment বেশি predictable।
- Node.js ecosystem ও desktop integration সমৃদ্ধ।

অসুবিধা:
- App/installer size সাধারণত বড়।
- Main/renderer process security boundary সতর্কভাবে configure করতে হয়।

**Decision gate:** Tauri proof-of-concept-এ Quranix-এর core feature ও offline behavior ঠিকমতো চললে Tauri-তেই এগোবে। WebView2 compatibility blocker থাকলে Electron পুনর্বিবেচনা করবে। বাস্তব test ছাড়া শুধু size দেখে final decision নয়।

## 4. Source architecture

প্রস্তাবিত layout (বর্তমান repository structure audit করে প্রয়োগ করতে হবে):

```text
quranix/
├─ index.html
├─ css/
├─ js/
├─ data/
├─ assets/
├─ docs/
│  └─ WINDOWS_DESKTOP_APP_GUIDE.md
└─ desktop/
   └─ tauri/
      ├─ src/
      ├─ assets/icons/
      └─ tauri.conf.json
```

নীতি:
1. Web/PWA ও Windows edition একই core UI এবং Quran data ব্যবহার করবে।
2. Platform-specific code ছোট adapter/module-এ সীমাবদ্ধ থাকবে।
3. Android-only Capacitor initialization Windows target-এ চালানো যাবে না।
4. Quran data-র divergent duplicate copy তৈরি করা যাবে না, যদি existing source assets reuse করা সম্ভব হয়।
5. Desktop app-এর প্রয়োজনীয় static resources local bundle-এ রাখতে হবে।
6. Existing repository structure বা build pipeline অকারণে সরানো যাবে না।

## 5. Offline strategy

Release-এর প্রধান শর্ত:
- App প্রথম launch থেকেই bundled Quran data ব্যবহার করতে পারবে।
- Core reading-এর জন্য network বাধ্যতামূলক হবে না।
- Quran text, বাংলা অনুবাদ, search data/index এবং essential UI assets local থাকতে হবে।
- Offline অবস্থায় cold launch/relaunch, navigation ও search কাজ করতে হবে।
- CDN/font/API অনুপস্থিত থাকলেও app fatal error দেবে না।
- Update check ব্যর্থ হলে installed version ব্যবহার করা যাবে।

WebView-তে service worker browser/PWA-এর মতোই কাজ করবে—এমন ধরে নেওয়া যাবে না। Tauri asset protocol, WebView cache এবং local resource loading পরীক্ষা করতে হবে। Essential data bundled local resources হিসেবে রাখা সবচেয়ে নির্ভরযোগ্য baseline।

## 6. Settings ও local storage

Theme, font size, last-read position, bookmark/favorite (যদি বর্তমান app-এ থাকে) এবং অন্যান্য settings update-এর পরও টিকে থাকতে হবে।

পরীক্ষা:
- App restart-এর পর settings persistence
- App upgrade-এর পর settings persistence
- Storage migration ও invalid/corrupt data fallback
- Uninstall/reinstall-এর পর data retention policy
- Backup/export feature থাকলে তার compatibility

WebView localStorage/IndexedDB persist করবে—এটি test ছাড়া guarantee করা যাবে না। Tauri app data directory বা উপযুক্ত storage API বিবেচনা করা যায়। Storage path ও uninstall behavior নথিবদ্ধ করতে হবে।

## 7. Capacitor ও native API audit

বর্তমান Android app-এ Capacitor এবং plugin আছে। Windows target-এর আগে প্রতিটির ব্যবহার audit করতে হবে।

| Existing capability | Windows handling |
|---|---|
| App lifecycle | Tauri/Electron lifecycle বা adapter |
| Filesystem | প্রয়োজন হলে desktop filesystem API; path permission সীমিত |
| Share | Windows share integration প্রয়োজন কি না যাচাই |
| Geolocation | Windows edition-এ feature প্রয়োজন হলে তবেই |
| Local notifications | Windows notification support ও প্রয়োজনীয়তা যাচাই |
| Android-specific config | Windows bundle থেকে বাদ |

যে plugin Windows target সমর্থন করে না, সেটি সরাসরি import/call করলে runtime error হতে পারে। Platform guard এবং graceful fallback দরকার।

## 8. Security ও Windows integration

- Tauri capabilities/permissions কেবল প্রয়োজনীয় command ও path-এ সীমাবদ্ধ রাখতে হবে।
- Arbitrary shell execution বা অপ্রয়োজনীয় native command expose করা যাবে না।
- External links default browser-এ খুলবে; trusted internal content আলাদা থাকবে।
- Remote navigation/content প্রয়োজন হলে allowlist ও navigation policy রাখতে হবে।
- App name, identifier, icon, publisher metadata ও version consistent হতে হবে।
- Release code signing বিবেচনা করতে হবে। Unsigned installer Windows SmartScreen warning দেখাতে পারে।
- Upgrade/uninstall যেন user data অকারণে overwrite/delete না করে।
- Installer ও updater-এর integrity যাচাই করতে হবে।

## 9. Build prerequisites

Windows build machine/CI-তে প্রয়োজন হতে পারে:
- Repository-supported Node.js LTS
- npm এবং lockfile অনুযায়ী dependencies
- Rust stable toolchain
- Visual Studio Build Tools-এর C++ workload
- Windows SDK
- Tauri CLI ও প্রয়োজনীয় project dependencies
- Tauri-এর জন্য WebView2 Runtime

নির্দিষ্ট version repository-তে pin করতে হবে। Local machine ও CI runner-এর toolchain version নথিবদ্ধ এবং সামঞ্জস্যপূর্ণ রাখতে হবে।

## 10. Implementation phases

### Phase 0 — Feasibility audit
- [ ] package scripts, entry points ও asset build pipeline audit
- [ ] Android/Capacitor imports ও native API usage শনাক্ত
- [ ] CDN, service worker, storage এবং browser API dependencies তালিকাভুক্ত
- [ ] Windows-unsupported feature ও fallback নির্ধারণ
- [ ] Tauri proof-of-concept-এ app launch, reading ও search যাচাই

### Phase 1 — Desktop shell
- [ ] Tauri project যোগ
- [ ] Existing web UI local assets হিসেবে load
- [ ] App identifier, name, icon ও window defaults configure
- [ ] Navigation ও external-link policy configure
- [ ] Windows debug build চালু

### Phase 2 — Core functionality
- [ ] Quran data ও বাংলা অনুবাদ local bundle-এ অন্তর্ভুক্ত
- [ ] 114 সূরা navigation ও ayah rendering পরীক্ষা
- [ ] Search এবং result selection পরীক্ষা
- [ ] Theme ও settings persistence পরীক্ষা
- [ ] Last-read/bookmark behavior যাচাই
- [ ] Network বিচ্ছিন্ন করে core workflow পরীক্ষা

### Phase 3 — Windows packaging
- [ ] NSIS Setup EXE configure
- [ ] MSI target configure (প্রয়োজন/সমর্থন যাচাই করে)
- [ ] Start Menu shortcut ও uninstall entry যাচাই
- [ ] Portable packaging feasibility পরীক্ষা
- [ ] App metadata, icon ও data storage policy যাচাই

### Phase 4 — Release hardening
- [ ] Clean Windows VM-এ fresh install
- [ ] Previous version থেকে upgrade test
- [ ] Uninstall/reinstall test
- [ ] Offline cold-start test
- [ ] Standard user account ও high-DPI test
- [ ] Signing/SmartScreen behavior পরীক্ষা
- [ ] Artifact hash, version ও release notes তৈরি

## 11. Test checklist

### Functional
- [ ] App launch/close
- [ ] 114টি সূরার navigation
- [ ] Arabic ayah ও বাংলা অনুবাদের alignment
- [ ] Search ও result selection
- [ ] Theme switch এবং restart-এর পর persistence
- [ ] Last-read/bookmark/settings persistence

### Offline
- [ ] Network বন্ধ রেখে cold launch
- [ ] Quran text ও translation render
- [ ] Search কাজ করে
- [ ] Theme/settings পরিবর্তন ও সংরক্ষণ
- [ ] Remote resource না থাকলেও fatal error হয় না

### Installer
- [ ] Fresh install
- [ ] Existing installation-এর ওপর upgrade
- [ ] Start Menu shortcut
- [ ] Uninstall
- [ ] Reinstall
- [ ] User data retention/deletion policy প্রত্যাশামতো

### Compatibility
- [ ] Supported Windows 10 build
- [ ] Windows 11
- [ ] x64 architecture
- [ ] Standard (non-admin) user
- [ ] High-DPI/display scaling
- [ ] WebView2 missing/old হলে installer behavior

## 12. Versioning ও release naming

Windows release version Quranix web release-এর সঙ্গে সামঞ্জস্যপূর্ণ রাখার প্রস্তাব:

- Product version: `2.0.372`
- Setup: `Quranix-Setup-v2.0.372.exe`
- MSI: `Quranix-v2.0.372.msi`
- Portable: `Quranix-Portable-v2.0.372.exe`

সব artifact একই source commit ও version থেকে build করতে হবে। CI-তে version consistency check যোগ করা উচিত। Release artifact-এর SHA-256 প্রকাশ করতে হবে।

## 13. Release acceptance criteria

Windows release ready হবে যখন:
1. Clean Windows environment-এ install ও launch হয়।
2. Core reading, navigation ও search কাজ করে।
3. প্রয়োজনীয় Quran data ও UI offline-এ উপলব্ধ।
4. Theme/settings restart ও update-এর পর টিকে থাকে।
5. Installer upgrade ও uninstall সঠিকভাবে কাজ করে।
6. Version metadata ও artifact naming মেলে।
7. Artifact integrity এবং SHA-256 যাচাই করা হয়।

## 14. Scope boundary

এই guide-এর scope হলো বিদ্যমান Quranix core web experience-কে Windows desktop-এ নির্ভরযোগ্যভাবে চালানো। Audio, Hadith বা অন্য বড় feature এই পরিকল্পনায় স্বয়ংক্রিয়ভাবে অন্তর্ভুক্ত নয়; সেগুলোর জন্য আলাদা scope ও roadmap দরকার।

## পরবর্তী কাজ

Repository source audit করে Phase 0 সম্পন্ন করতে হবে। Tauri project বা Windows build শুরু করার আগে compatibility blocker, unsupported API এবং প্রয়োজনীয় code changes চিহ্নিত করতে হবে।
