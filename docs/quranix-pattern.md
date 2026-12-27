# Quranix প্যাটার্ন রেকর্ড

## উদ্দেশ্য
- সাইটের সব প্যাটার্নের প্রম্পট, টুল, তারিখ, ফাইনাল ফাইলের রেকর্ড এক জায়গায় রাখা।
- জেমিনির সোর্স আউটপুট থেকে এক্সাক্ট প্রম্পট নেওয়া হয়েছে, আমাদের রেকর্ডের সঙ্গে মিলিয়ে চেক করা হয়েছে

## নিয়ম
- এক প্যাটার্ন মানে একটা আলাদা অংশ
- এক্সাক্ট প্রম্পট মানে আসলে যে প্রম্পট ব্যবহার হয়েছে, ব্যাকআপ প্রম্পট ব্যবহার না হলে নোটে আলাদা করে লেখা থাকবে
- অরিজিনাল আউটপুট ওভাররাইট করা হবে না
- এডিট হলে নতুন ভার্সন হবে
- বাতিল ভার্সন ফাইনালের সঙ্গে মেশানো হবে না
- ব্যাকগ্রাউন্ডের দাবি আর আসল ব্যাকগ্রাউন্ড আলাদা, ফাইল চেক না করে ট্রান্সপারেন্ট ফাইনাল লেখা হবে না
- ফাইনাল ফাইলের নামে `pattern-` prefix থাকবে, কারণ ফাইলগুলো `assets/images`-এ অন্য ছবির সঙ্গে একসাথে থাকে; নম্বর থাকবে না

## কমন স্টাইল
- টাইল: স্কয়ার ১:১
- লাইন: সরু অফ হোয়াইট আউটলাইন, ফিল নেই
- ব্যবহার: ব্যাকগ্রাউন্ড রিপিট, স্ট্রেচ না, যেকোনো অনুপাতে রিপিট করে ব্যবহার হবে
- কনট্রাস্ট: হালকা, যাতে ওপরে লেখা বা UI কার্ড পড়া যায়

## সামারি
| আইডি | প্যাটার্ন | অবস্থা | তৈরি করেছে | তারিখ | ফাইনাল ফাইল |
| --- | --- | --- | --- | --- | --- |
| 01 | খাতাম | ফাইনাল | জেমিনি | 2026-12-26 | pattern-khatam.webp |
| 02 | ইরানি | ফাইনাল | জেমিনি | 2026-12-26 | pattern-irani.webp |
| 03 | টার্কি | ফাইনাল | জেমিনি | 2026-12-26 | pattern-turkey.webp |
| 04 | প্যালেস্টাইন | ফাইনাল | জেমিনি | 2026-12-26 | pattern-palestine.webp |
| 05 | সিরিয়ান | ফাইনাল | জেমিনি | 2026-12-26 | pattern-siriyan.webp |
| 06 | আরবি | ফাইনাল | জেমিনি | 2026-12-26 | pattern-arabic.webp |
| 07 | জামদানি | ফাইনাল | জেমিনি | 2026-12-26 | pattern-jamdani.webp |
| 08 | মুঘল | ফাইনাল | জেমিনি | 2026-12-26 | pattern-mughal.webp |
| 09 | আর্ট ডেকো ফ্যান | ফাইনাল | জেমিনি | 2026-12-26 | pattern-art-deco.webp |
| 10 | কেল্টিক নট | ফাইনাল | জেমিনি | 2026-12-26 | pattern-celtic.webp |

## প্যাটার্নের বিস্তারিত

### 01 খাতাম
- অবস্থা: ফাইনাল
- মোটিফ: আট কোণা তারা, ৪৫ ডিগ্রি ঘোরানো দুটি বর্গক্ষেত্রের ওভারল্যাপ, মাঝখানে ছোট বৃত্ত, সমান দূরত্বের গ্রিড
- আইডিয়া: ইউজার
- প্রম্পট দিয়েছে: মেটা এআই
- তৈরি করেছে: জেমিনি
- তারিখ: 2026-12-26
- স্টাইল রেফারেন্স: প্রম্পটে রেফারেন্সের কথা নেই, কোনো রেফারেন্স ইমেজও দেওয়া হয়নি, এটাই প্রথম প্যাটার্ন টাইল
- এক্সাক্ট প্রম্পট:
```text
Create a seamless repeating Islamic geometric pattern tile in flat vector line-art style, square 1:1, PNG with alpha channel. The motif is an eight-pointed star formed by two overlapping squares rotated 45 degrees, with a small perfect circle in the center of each star. Arrange the motifs in a clean, evenly spaced grid with generous empty space between them. Use only very thin, soft off-white outline strokes with low contrast and no fill, on a fully transparent background. Keep the pattern subtle, minimal and uncluttered so text or UI cards placed on top remain clearly readable. Perfect symmetry, clean precise lines, and the pattern must tile seamlessly in all directions with matching edges. No text, no calligraphy, no gradient, no solid background, no shadow, no mockup, no border, no extra symbols or decorations.
```
- অরিজিনাল ফাইল: জানা নেই, রেকর্ড নেই
- ফাইনাল ফাইল: pattern-khatam.webp
- আসল ব্যাকগ্রাউন্ড: চেক বাকি, আলফা যাচাই করা হয়নি
- ট্রান্সপারেন্ট ভার্সন: আলফা চেক বাকি
- SVG ভার্সন: বাকি
- সাইটে ব্যবহার: বাকি
- CSS ব্যাকগ্রাউন্ড সাইজ: বাকি, রিপিট হবে, স্ট্রেচ না
- টেস্ট: চ্যাটে চোখে দেখে চেক হয়েছে, আনুষ্ঠানিক সিমলেস / ওয়াইড / লম্বা / ডার্ক / লাইট / লেখা টেস্ট বাকি
- রেপো কমিট: বাকি
- নোট: একবারেই হয়েছে, রিট্রাই নেই। ব্যাকগ্রাউন্ড ট্রান্সপারেন্ট বলে দাবি করা হয়েছে, জেমিনি প্রিভিউতে কালো ব্যাকগ্রাউন্ডের কথা বলেছে, আসল আলফা চেক বাকি

### 02 ইরানি
- অবস্থা: ফাইনাল
- মোটিফ: আট পাপড়ির রোসেট মেডালিয়ন, অ্যারাবেস্ক লতার ডায়মন্ড ফ্রেম, ছোট পাতা ও পালমেট কুঁড়ি
- আইডিয়া: ইউজার, ইরানি ক্যাটাগরি ইউজার বলেছে
- প্রম্পট দিয়েছে: মেটা এআই
- তৈরি করেছে: জেমিনি
- তারিখ: 2026-12-26
- স্টাইল রেফারেন্স: জেমিনি জানিয়েছে, প্রম্পটে ০১ খাতামের স্টাইল, লাইনের পুরুত্ব, স্পেসিং ও হালকা ভাবের কথা ছিল, কিন্তু আলাদা রেফারেন্স ইমেজ যায়নি
- এক্সাক্ট প্রম্পট:
```text
Use the reference image only for style, line weight, spacing and subtlety. Create a new seamless repeating Iranian Persian pattern tile in flat vector line-art style, square 1:1, PNG with alpha channel. Each repeat has one symmetrical eight-petal rosette medallion in the center, surrounded by delicate curving arabesque vine stems forming a loose diamond frame, with small split leaves and palmette buds near the corners. Arrange the motifs in a clean, evenly spaced grid with generous empty space between them. Use only very thin, soft off-white outline strokes with low contrast and no fill, on a fully transparent background. Keep the pattern subtle, minimal and uncluttered so text or UI cards placed on top remain clearly readable. Perfect symmetry, clean precise lines, and the pattern must tile seamlessly in all directions with matching edges. No text, no calligraphy, no gradient, no solid background, no shadow, no mockup, no border, no extra symbols or decorations.
```
- অরিজিনাল ফাইল: জানা নেই, রেকর্ড নেই
- ফাইনাল ফাইল: pattern-irani.webp
- আসল ব্যাকগ্রাউন্ড: চেক বাকি, আলফা যাচাই করা হয়নি
- ট্রান্সপারেন্ট ভার্সন: আলফা চেক বাকি
- SVG ভার্সন: বাকি
- সাইটে ব্যবহার: বাকি
- CSS ব্যাকগ্রাউন্ড সাইজ: বাকি, রিপিট হবে, স্ট্রেচ না
- টেস্ট: চ্যাটে চোখে দেখে চেক হয়েছে, আনুষ্ঠানিক সিমলেস / ওয়াইড / লম্বা / ডার্ক / লাইট / লেখা টেস্ট বাকি
- রেপো কমিট: বাকি
- নোট: একবারেই হয়েছে, রিট্রাই নেই। ব্যাকগ্রাউন্ড ট্রান্সপারেন্ট বলে দাবি করা হয়েছে, আসল আলফা চেক বাকি

### 03 টার্কি
- অবস্থা: ফাইনাল
- মোটিফ: তিন পাপড়ির টিউলিপ, সূচালো ডিম্বাকৃতি ফ্রেম, দুই পাশে কার্নেশন কুঁড়ি ও সাজ পাতা
- আইডিয়া: ইউজার, টার্কি ক্যাটাগরি ইউজার বলেছে
- প্রম্পট দিয়েছে: মেটা এআই
- তৈরি করেছে: জেমিনি
- তারিখ: 2026-12-26
- স্টাইল রেফারেন্স: জেমিনি জানিয়েছে, প্রম্পটে ০২ ইরানির স্টাইল, লাইনের পুরুত্ব, স্পেসিং ও হালকা ভাবের কথা ছিল, কিন্তু আলাদা রেফারেন্স ইমেজ যায়নি
- এক্সাক্ট প্রম্পট:
```text
Use the reference image only for style, line weight, spacing and subtlety. Create a new seamless repeating Turkish Ottoman pattern tile in flat vector line-art style, square 1:1, PNG with alpha channel. Each repeat has one elegant stylized tulip with three pointed petals in the center, inside a loose pointed-oval ogival frame, with one small carnation bud and one curling serrated saz leaf on each side. Arrange the motifs in a clean, evenly spaced grid with generous empty space between them. Use only very thin, soft off-white outline strokes with low contrast and no fill, on a fully transparent background. Keep the pattern subtle, minimal and uncluttered so text or UI cards placed on top remain clearly readable. Perfect symmetry, clean precise lines, and the pattern must tile seamlessly in all directions with matching edges. No text, no calligraphy, no gradient, no solid background, no shadow, no mockup, no border, no extra symbols or decorations.
```
- অরিজিনাল ফাইল: জানা নেই, রেকর্ড নেই
- ফাইনাল ফাইল: pattern-turkey.webp
- আসল ব্যাকগ্রাউন্ড: চেক বাকি, আলফা যাচাই করা হয়নি
- ট্রান্সপারেন্ট ভার্সন: আলফা চেক বাকি
- SVG ভার্সন: বাকি
- সাইটে ব্যবহার: বাকি
- CSS ব্যাকগ্রাউন্ড সাইজ: বাকি, রিপিট হবে, স্ট্রেচ না
- টেস্ট: চ্যাটে চোখে দেখে চেক হয়েছে, আনুষ্ঠানিক সিমলেস / ওয়াইড / লম্বা / ডার্ক / লাইট / লেখা টেস্ট বাকি
- রেপো কমিট: বাকি
- নোট: একবারেই হয়েছে, রিট্রাই নেই। ব্যাকগ্রাউন্ড ট্রান্সপারেন্ট বলে দাবি করা হয়েছে, আসল আলফা চেক বাকি

### 04 প্যালেস্টাইন
- অবস্থা: ফাইনাল
- মোটিফ: ধাপযুক্ত ডায়মন্ড মেডালিয়ন, ভেতরে ছোট সাইপ্রেস গাছ, চার কোণায় ধাপযুক্ত ত্রিভুজ
- আইডিয়া: ইউজার, প্যালেস্টাইন ক্যাটাগরি ইউজার বলেছে
- প্রম্পট দিয়েছে: মেটা এআই
- তৈরি করেছে: জেমিনি
- তারিখ: 2026-12-26
- স্টাইল রেফারেন্স: আসল রেফারেন্স ইমেজ গেছে: আগের টার্কি ইমেজ, watermarked_img_2530413536560331605.png। শুধু স্টাইল, লাইনের পুরুত্ব, স্পেসিং ও হালকা ভাবের জন্য
- এক্সাক্ট প্রম্পট:
```text
Use the reference image only for style, line weight, spacing and subtlety. Create a new seamless repeating Palestinian tatreez inspired pattern tile in flat vector line-art style, square 1:1, PNG with alpha channel. Each repeat has one symmetrical stepped diamond medallion outline in the center, with one small stylized cypress tree motif inside it and four tiny stepped triangle motifs near the corners. Use clean angular stepped edges, arranged in an evenly spaced grid with generous empty space between motifs. Use only very thin, soft off-white outline strokes with low contrast and no fill, on a fully transparent background. Keep the pattern subtle, minimal and uncluttered so text or UI cards placed on top remain clearly readable. Perfect symmetry, clean precise lines, and the pattern must tile seamlessly in all directions with matching edges. No filled cross-stitch pixels, no red or black colors, no flag, no text, no calligraphy, no gradient, no solid background, no shadow, no mockup, no border, no extra symbols or decorations.
```
- অরিজিনাল ফাইল: জানা নেই, রেকর্ড নেই
- ফাইনাল ফাইল: pattern-palestine.webp
- আসল ব্যাকগ্রাউন্ড: চেক বাকি, আলফা যাচাই করা হয়নি
- ট্রান্সপারেন্ট ভার্সন: আলফা চেক বাকি
- SVG ভার্সন: বাকি
- সাইটে ব্যবহার: বাকি
- CSS ব্যাকগ্রাউন্ড সাইজ: বাকি, রিপিট হবে, স্ট্রেচ না
- টেস্ট: চ্যাটে চোখে দেখে চেক হয়েছে, আনুষ্ঠানিক সিমলেস / ওয়াইড / লম্বা / ডার্ক / লাইট / লেখা টেস্ট বাকি
- রেপো কমিট: বাকি
- নোট: একবারেই হয়েছে, রিট্রাই নেই। ব্যাকগ্রাউন্ড ট্রান্সপারেন্ট বলে দাবি করা হয়েছে, আসল আলফা চেক বাকি

### 05 সিরিয়ান
- অবস্থা: ফাইনাল
- মোটিফ: অষ্টভুজ মেডালিয়ন, আসল ছবিতে মাঝখানে রোসেট, চারপাশে আটটি ঘুড়ি আকৃতির লজেঞ্জ, হালকা অষ্টভুজ জালি
- আইডিয়া: ইউজার, সিরিয়ান ক্যাটাগরি ইউজার বলেছে
- প্রম্পট দিয়েছে: মেটা এআই
- তৈরি করেছে: জেমিনি
- তারিখ: 2026-12-26
- স্টাইল রেফারেন্স: জেমিনি জানিয়েছে, প্রম্পটে ০৪ প্যালেস্টাইনের স্টাইল, লাইনের পুরুত্ব, স্পেসিং ও হালকা ভাবের কথা ছিল, কিন্তু আলাদা রেফারেন্স ইমেজ যায়নি
- এক্সাক্ট প্রম্পট:
```text
Use the reference image only for style, line weight, spacing and subtlety. Create a new seamless repeating Syrian Damascene geometric inlay pattern tile in flat vector line-art style, square 1:1, PNG with alpha channel. Each repeat has one central octagonal medallion outline with a small eight-point star inside it, surrounded by eight small kite-shaped lozenge outlines radiating outward and connected by thin straight lines forming a loose octagonal lattice. Arrange the motifs in a clean, evenly spaced grid with generous empty space between them. Use only very thin, soft off-white outline strokes with low contrast and no fill, on a fully transparent background. Keep the pattern subtle, minimal and uncluttered so text or UI cards placed on top remain clearly readable. Perfect symmetry, clean precise lines, and the pattern must tile seamlessly in all directions with matching edges. No wood texture, no mother-of-pearl shine, no brown colors, no text, no calligraphy, no gradient, no solid background, no shadow, no mockup, no border, no extra symbols or decorations.
```
- অরিজিনাল ফাইল: জানা নেই, রেকর্ড নেই
- ফাইনাল ফাইল: pattern-siriyan.webp
- আসল ব্যাকগ্রাউন্ড: চেক বাকি, আলফা যাচাই করা হয়নি
- ট্রান্সপারেন্ট ভার্সন: আলফা চেক বাকি
- SVG ভার্সন: বাকি
- সাইটে ব্যবহার: বাকি
- CSS ব্যাকগ্রাউন্ড সাইজ: বাকি, রিপিট হবে, স্ট্রেচ না
- টেস্ট: চ্যাটে চোখে দেখে চেক হয়েছে, আনুষ্ঠানিক সিমলেস / ওয়াইড / লম্বা / ডার্ক / লাইট / লেখা টেস্ট বাকি
- রেপো কমিট: বাকি
- নোট: একবারেই হয়েছে, রিট্রাই নেই। প্রম্পটে মাঝখানে আট কোণা তারা ছিল, আসল ছবিতে রোসেট হয়েছে। লাইন খুব হালকা। ব্যাকগ্রাউন্ড ট্রান্সপারেন্ট বলে দাবি করা হয়েছে, আসল আলফা চেক বাকি

### 06 আরবি
- অবস্থা: ফাইনাল
- মোটিফ: বড় সরু বৃত্তের আউটলাইন, হালকা ওভারল্যাপ, চারটি বৃত্তের ফাঁকে ছোট চার কোণা তারা
- আইডিয়া: ইউজার, আরবি ক্যাটাগরি ইউজার বলেছে
- প্রম্পট দিয়েছে: মেটা এআই
- তৈরি করেছে: জেমিনি
- তারিখ: 2026-12-26
- স্টাইল রেফারেন্স: জেমিনি জানিয়েছে, প্রম্পটে ০৫ সিরিয়ানের স্টাইল, লাইনের পুরুত্ব, স্পেসিং ও হালকা ভাবের কথা ছিল, কিন্তু আলাদা রেফারেন্স ইমেজ যায়নি
- এক্সাক্ট প্রম্পট:
```text
Use the reference image only for style, line weight, spacing and subtlety. Create a new seamless repeating Arabic mashrabiya lattice inspired pattern tile in flat vector line-art style, square 1:1, PNG with alpha channel. Each repeat has one large thin circle outline in a loose grid, lightly overlapping the neighboring circles, with one small four-pointed star outline in the gap between four circles. Keep the circles large and sparse with generous empty space inside them. Use only very thin, soft off-white outline strokes with low contrast and no fill, on a fully transparent background. Keep the pattern subtle, minimal and uncluttered so text or UI cards placed on top remain clearly readable. Perfect symmetry, clean precise lines, and the pattern must tile seamlessly in all directions with matching edges. No dense lattice screen, no wood texture, no brown colors, no crescent symbol, no text, no calligraphy, no gradient, no solid background, no shadow, no mockup, no border, no extra symbols or decorations.
```
- অরিজিনাল ফাইল: জানা নেই, রেকর্ড নেই
- ফাইনাল ফাইল: pattern-arabic.webp
- আসল ব্যাকগ্রাউন্ড: চেক বাকি, আলফা যাচাই করা হয়নি
- ট্রান্সপারেন্ট ভার্সন: আলফা চেক বাকি
- SVG ভার্সন: বাকি
- সাইটে ব্যবহার: বাকি
- CSS ব্যাকগ্রাউন্ড সাইজ: বাকি, রিপিট হবে, স্ট্রেচ না
- টেস্ট: চ্যাটে চোখে দেখে চেক হয়েছে, আনুষ্ঠানিক সিমলেস / ওয়াইড / লম্বা / ডার্ক / লাইট / লেখা টেস্ট বাকি
- রেপো কমিট: বাকি
- নোট: একবারেই হয়েছে, রিট্রাই নেই। সবচেয়ে ফাঁকা ও প্লেইন, সাইজ ছোট করে রিপিট করলে জালির ভাব বেশি বুঝবে। ব্যাকগ্রাউন্ড ট্রান্সপারেন্ট বলে দাবি করা হয়েছে, জেমিনি প্রিভিউতে কালো ব্যাকগ্রাউন্ডের কথা বলেছে, আসল আলফা চেক বাকি

### 07 জামদানি
- অবস্থা: ফাইনাল
- মোটিফ: ডায়মন্ড আকৃতির জামদানি বুটি, মাঝখানে ছোট আট পাপড়ির ফুল, ডায়মন্ডের চার কোণার বাইরে চারটি ছোট ফাঁপা বিন্দু, অফসেট গ্রিড
- আইডিয়া: ইউজার বাংলাদেশি প্যাটার্ন চেয়েছে, জামদানি মোটিফ মেটা এআই সাজেস্ট করেছে
- প্রম্পট দিয়েছে: মেটা এআই
- তৈরি করেছে: জেমিনি
- তারিখ: 2026-12-26
- স্টাইল রেফারেন্স: আসল রেফারেন্স ইমেজ গেছে: আগের আরবি ইমেজ, watermarked_img_9185052995160005946.png। শুধু স্টাইল, লাইনের পুরুত্ব, স্পেসিং ও হালকা ভাবের জন্য
- এক্সাক্ট প্রম্পট:
```text
Use the reference image only for style, line weight, spacing and subtlety. Create a new seamless repeating Bangladeshi jamdani buti inspired pattern tile in flat vector line-art style, square 1:1, PNG with alpha channel. Each repeat has one small diamond-shaped jamdani buti outline with a tiny eight-petal flower outline in its centre, and four tiny hollow dot outlines just outside the four points of the diamond. Arrange the buti motifs in a loose offset grid with generous empty space between them. Use only very thin, soft off-white outline strokes with low contrast and no fill, on a fully transparent background. Keep the pattern subtle, minimal and uncluttered so text or UI cards placed on top remain clearly readable. Perfect symmetry, clean precise lines, and the pattern must tile seamlessly in all directions with matching edges. No saree, no fabric texture, no weaving threads, no gold zari, no colors, no dense embroidery, no text, no calligraphy, no gradient, no solid background, no shadow, no mockup, no border, no extra symbols or decorations.
```
- অরিজিনাল ফাইল: জানা নেই, রেকর্ড নেই
- ফাইনাল ফাইল: pattern-jamdani.webp
- আসল ব্যাকগ্রাউন্ড: চেক বাকি, আলফা যাচাই করা হয়নি
- ট্রান্সপারেন্ট ভার্সন: আলফা চেক বাকি
- SVG ভার্সন: বাকি
- সাইটে ব্যবহার: বাকি
- CSS ব্যাকগ্রাউন্ড সাইজ: বাকি, রিপিট হবে, স্ট্রেচ না
- টেস্ট: চ্যাটে চোখে দেখে চেক হয়েছে, আনুষ্ঠানিক সিমলেস / ওয়াইড / লম্বা / ডার্ক / লাইট / লেখা টেস্ট বাকি
- রেপো কমিট: বাকি
- নোট: একবারেই হয়েছে, রিট্রাই নেই। ডায়মন্ড আকৃতি প্যালেস্টাইনেরটার সঙ্গে একটু মেলে, মাঝের ফুল ও বিন্দু দিয়ে আলাদা বোঝা যায়। ব্যাকগ্রাউন্ড ট্রান্সপারেন্ট বলে দাবি করা হয়েছে, আসল আলফা চেক বাকি

### 08 মুঘল
- অবস্থা: ফাইনাল
- মোটিফ: খাঁজকাটা মেহরাব আকৃতির ফ্রেম, ভেতরে প্রতিসম মুঘল ফুলের গাছ, চারপাশে তির্যক ফুল লতার জালি
- আইডিয়া: ইউজার সাবকন্টিনেন্ট প্যাটার্ন চেয়েছে, মুঘল নাম মেটা এআই সাজেস্ট করেছে, মোটিফের ডিজাইন জেমিনি নিজে নিয়েছে
- প্রম্পট দিয়েছে: ইউজার, ছোট নির্দেশ। মেটা এআইয়ের বিস্তারিত মুঘল জালি প্রম্পট ব্যাকআপ ছিল, ব্যবহার হয়নি
- তৈরি করেছে: জেমিনি
- তারিখ: 2026-12-26
- স্টাইল রেফারেন্স: জেমিনি জানিয়েছে, আলাদা রেফারেন্স ইমেজ যায়নি। আগের ০১ থেকে ০৭ প্যাটার্নের কাঠামো, স্টাইল, স্পেসিং, হালকা ভাব ও সিমলেস টাইলিং অনুসরণ করেছে
- এক্সাক্ট প্রম্পট:
```text
good. structure to bujhla. ekhon ar prompt debo na. tumi nije banabe. ebar  mughal pattern banao
```
- অরিজিনাল ফাইল: জানা নেই, রেকর্ড নেই
- ফাইনাল ফাইল: pattern-mughal.webp
- আসল ব্যাকগ্রাউন্ড: চেক বাকি, আলফা যাচাই করা হয়নি
- ট্রান্সপারেন্ট ভার্সন: আলফা চেক বাকি
- SVG ভার্সন: বাকি
- সাইটে ব্যবহার: বাকি
- CSS ব্যাকগ্রাউন্ড সাইজ: বাকি, রিপিট হবে, স্ট্রেচ না
- টেস্ট: চ্যাটে চোখে দেখে চেক হয়েছে, আনুষ্ঠানিক সিমলেস / ওয়াইড / লম্বা / ডার্ক / লাইট / লেখা টেস্ট বাকি
- রেপো কমিট: বাকি
- নোট: একবারেই হয়েছে, রিট্রাই নেই। জেমিনি নিজে কাঠামো বুঝে মাঝখানে প্রধান মোটিফ, যথেষ্ট ফাঁকা জায়গা, ফিল ছাড়া সরু অফ হোয়াইট আউটলাইন রেখে খাঁজকাটা মেহরাব ও ফুল লতার জালি বেছে নিয়েছে। এটা একটু বেশি সাজানো, বড় জায়গায় ভালো লাগবে, ছোট সাইজে মাঝের ফুল ঘন লাগতে পারে। ব্যাকগ্রাউন্ড ট্রান্সপারেন্ট বলে দাবি করা হয়েছে, আসল আলফা চেক বাকি

### 09 আর্ট ডেকো ফ্যান
- অবস্থা: ফাইনাল
- মোটিফ: প্রতিসম স্ক্যালপড রশ্মিযুক্ত আর্ট ডেকো ফ্যান, মাঝে ছোট জ্যামিতিক ডায়মন্ড, অফসেট গ্রিড
- আইডিয়া: ইউজার ওয়েস্টার্ন প্যাটার্ন চেয়েছে, আর্ট ডেকো ফ্যান নাম মেটা এআই সাজেস্ট করেছে, মোটিফের ডিজাইন জেমিনি নিজে নিয়েছে
- প্রম্পট দিয়েছে: ইউজার, ছোট নির্দেশ। মেটা এআইয়ের বিস্তারিত আর্ট ডেকো প্রম্পট ব্যাকআপ ছিল, ব্যবহার হয়নি
- তৈরি করেছে: জেমিনি
- তারিখ: 2026-12-26
- স্টাইল রেফারেন্স: জেমিনি জানিয়েছে, আলাদা রেফারেন্স ইমেজ যায়নি। আগের প্যাটার্নগুলোর কাঠামো, গ্রিড স্পেসিং, লাইন আর্ট স্টাইল ও সিমলেস টাইলিং অনুসরণ করেছে
- এক্সাক্ট প্রম্পট:
```text
09 hobe art deco fan
```
- অরিজিনাল ফাইল: জানা নেই, রেকর্ড নেই
- ফাইনাল ফাইল: pattern-art-deco.webp
- আসল ব্যাকগ্রাউন্ড: চেক বাকি, আলফা যাচাই করা হয়নি
- ট্রান্সপারেন্ট ভার্সন: আলফা চেক বাকি
- SVG ভার্সন: বাকি
- সাইটে ব্যবহার: বাকি
- CSS ব্যাকগ্রাউন্ড সাইজ: বাকি, রিপিট হবে, স্ট্রেচ না
- টেস্ট: চ্যাটে চোখে দেখে চেক হয়েছে, আনুষ্ঠানিক সিমলেস / ওয়াইড / লম্বা / ডার্ক / লাইট / লেখা টেস্ট বাকি
- রেপো কমিট: বাকি
- নোট: একবারেই হয়েছে, রিট্রাই নেই। জেমিনি নিজে ঘন প্যাটার্ন না করে ফ্যান মোটিফ আলাদা ইউনিট হিসেবে অফসেট গ্রিডে বসিয়েছে, সোনালি বা গাঢ় রং না দিয়ে সরু আউটলাইন রেখেছে। রশ্মির লাইন অনেকগুলো তাই ভেতরে একটু ঘন, লাইন হালকা বলে লেখা বসবে। ব্যাকগ্রাউন্ড ট্রান্সপারেন্ট বলে দাবি করা হয়েছে, জেমিনি প্রিভিউতে কালো ব্যাকগ্রাউন্ডের কথা বলেছে, আসল আলফা চেক বাকি

### 10 কেল্টিক নট
- অবস্থা: ফাইনাল
- মোটিফ: বৃত্তাকার জড়ানো কেল্টিক নট মেডালিয়ন, মাঝখানে ক্রস আকৃতির ইন্টারলেস, সমান দূরত্বের গ্রিড ও যথেষ্ট ফাঁকা জায়গা
- আইডিয়া: ইউজার ওয়েস্টার্ন প্যাটার্ন চেয়েছে, কেল্টিক নট নাম মেটা এআই সাজেস্ট করেছে, মোটিফের ডিজাইন জেমিনি নিজে নিয়েছে
- প্রম্পট দিয়েছে: ইউজার, ছোট নির্দেশ। মেটা এআইয়ের বিস্তারিত কেল্টিক প্রম্পট ব্যাকআপ ছিল, ব্যবহার হয়নি
- তৈরি করেছে: জেমিনি
- তারিখ: 2026-12-26
- স্টাইল রেফারেন্স: আসল রেফারেন্স ইমেজ গেছে: আগের আর্ট ডেকো ফ্যান ইমেজ, watermarked_img_9269378767576328521.png। শুধু আগের সেটের কাঠামো, স্টাইল, স্পেসিং ও হালকা ভাবের জন্য
- এক্সাক্ট প্রম্পট:
```text
10 hobe celtic knot
```
- অরিজিনাল ফাইল: জানা নেই, রেকর্ড নেই
- ফাইনাল ফাইল: pattern-celtic.webp
- আসল ব্যাকগ্রাউন্ড: চেক বাকি, আলফা যাচাই করা হয়নি
- ট্রান্সপারেন্ট ভার্সন: আলফা চেক বাকি
- SVG ভার্সন: বাকি
- সাইটে ব্যবহার: বাকি
- CSS ব্যাকগ্রাউন্ড সাইজ: বাকি, রিপিট হবে, স্ট্রেচ না
- টেস্ট: চ্যাটে চোখে দেখে চেক হয়েছে, আনুষ্ঠানিক সিমলেস / ওয়াইড / লম্বা / ডার্ক / লাইট / লেখা টেস্ট বাকি
- রেপো কমিট: বাকি
- নোট: একবারেই হয়েছে, রিট্রাই নেই। জেমিনি নিজে কেল্টিক নট পুরো ক্যানভাসে না ছড়িয়ে বৃত্তাকার মেডালিয়নে রেখেছে, যাতে চারপাশে ফাঁকা থাকে। মেডালিয়নের ভেতরে বিস্তারিত বেশি, ছোট সাইজে ঘন লাগতে পারে। ইউজার পরে বলেছে: good. darun kaj korcho. ব্যাকগ্রাউন্ড ট্রান্সপারেন্ট বলে দাবি করা হয়েছে, আসল আলফা চেক বাকি

## বাতিল / রিজেক্টেড
| প্যাটার্ন | ফাইল | কারণ |
| --- | --- | --- |
| নেই | নেই | রিট্রাই বা বাতিল ভার্সনের রেকর্ড নেই |

## চেঞ্জ লগ
| তারিখ | প্যাটার্ন | পরিবর্তন |
| --- | --- | --- |
| 2026-12-26 | ০১ থেকে ১০ | রেকর্ড বাংলা স্ক্রিপ্টে করা হয়েছে, এক্সাক্ট প্রম্পট ও ফাইনাল ফাইলের নাম আগের মতোই রাখা হয়েছে |
| 2026-12-26 | ০১ থেকে ১০ | জেমিনির জানানো তথ্য অনুযায়ী কোন প্যাটার্নে আসল রেফারেন্স ইমেজ গেছে আর কোনটায় যায়নি, সেটা স্পষ্ট করা হয়েছে |
| 2026-12-27 | ০১ থেকে ১০ | অরিজিনাল PNG থেকে 1024×1024 flat color, alpha threshold 32 ও 16 level quantize করে lossless WebP করা হয়েছে, মোট 476 KiB; অরিজিনাল PNG repo-তে রাখা হয়নি, final file `assets/images/pattern-*.webp` |
