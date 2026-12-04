# QX Tafsir UI — Demo

এটি Quranix-এর জন্য একটি বিচ্ছিন্ন তাফসির-পাঠ UI prototype। এটি মূল অ্যাপের কোনো ফাইল, navigation, API loader বা service worker-এ যুক্ত নয়।

## Preview

GitHub Pages-এ প্রকাশিত হলে: `/demos/qx-tafsir-ui/`

## Structure

- `index.html` — ডেমোর markup
- `qx-tafsir-ui.css` — সম্পূর্ণ scoped visual styles
- `qx-tafsir-ui.js` — demo data renderer ও interaction

## Prototype-এ যা আছে

- Tafsir source selector (দুটি mock source)
- Surah selector (metadata demonstration)
- Tafsir / References tab
- আলাদা Arabic ayah, translation ও commentary presentation
- Font size এবং line-height controls
- Light / dark preview
- Tafsir text copy action
- Responsive mobile-first layout

## Data integration contract (পরবর্তী ধাপ)

বাস্তব API যুক্ত করার সময় UI-কে API provider-এর HTML সরাসরি render করতে হবে না। একটি adapter API response-কে নিচের internal shape-এ normalize করবে:

```js
{
  source: { id: "provider-id", name: "তাফসিরের নাম" },
  verse: { surah: 2, ayah: 255, title: "আয়াতুল কুরসি" },
  arabic: "...",
  translation: "...",
  content: [
    { type: "paragraph", text: "..." },
    { type: "heading", text: "..." }
  ],
  references: ["..."]
}
```

Renderer-এ API-র text `textContent` / DOM text nodes দিয়ে বসাতে হবে। API থেকে HTML এলে sanitize না করে `innerHTML` ব্যবহার করা যাবে না। কোনো source attribution বা reference কেবল API-তে থাকলে দেখাতে হবে।

**সব লেখা বর্তমানে mock/demo content; কোনো বাস্তব তাফসিরের উদ্ধৃতি নয়।**
