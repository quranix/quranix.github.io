# জেলা ও বিভাগের ছবি — AI-সৃষ্ট ছবির রেকর্ড

`data/districts/`-এ ৬৫টি ছবি আছে: ৬৪ জেলার ছবি ও
`default_mustard_field.webp`। ছবিগুলো AI tool দিয়ে তৈরি।
মোটামুটি ৮০% Meta AI, বাকি Gemini দিয়ে তৈরি, প্রম্পটগুলো
Meta AI লিখে দিয়েছে (মালিকের বক্তব্য)। কিছু ছবিতে brush
effect-ও Meta AI দিয়ে করা।

- প্রতি ফাইলের tool, তৈরির তারিখ ও prompt আলাদা করে সংরক্ষণ
  করা হয়নি, সংশ্লিষ্ট chat-ও মুছে ফেলা হয়েছে। তাই ওই তথ্য
  আন্দাজে লেখা হয়নি।
- ছবিগুলো আগে repo-তে ছিল, পরে "Remove unused legacy district
  images" commit-গুলোতে একে একে মুছে ফেলা হয়।
- ২০২৬-১২-২৫ তারিখে commit `2265290^` থেকে ছবিগুলো ফিরিয়ে
  আনা হয়। ফেরত আনার সময় সব ফাইলের নাম ছোট হাতের অক্ষরে
  একই style-এ করা হয়। বর্তমান `early` tree-তে ৬৫টি tracked WebP-এর মোট আকার ৫,৮৫৬,০৩২ bytes (প্রায় ৫.৮৬ MB)।
- জেলা select করলে নামাজ পাতার হিরোতে শুধু ওই জেলার একটি
  ছবি load করার চেষ্টা হয়। ছবি offline-এ unavailable হলে বা
  load fail করলে pattern design থাকে; "AI দিয়ে তৈরি ছবি"
  label শুধু ছবি সফলভাবে load হলে দেখায়।
- বিভাগের fallback হিসেবে বাছাই করা ৮টি ছবি lazy cache হয়
  এবং Android bundle-এ থাকে। Android-এ এই ৮টির বাইরে
  নির্বাচিত জেলার ছবি `https://quranix.github.io/` URL দিয়ে
  online load হয়; অন্য জেলার ছবিগুলো precache বা bundle হয় না।
- District image-এর online request Download Manager-এর
  network preference ও Data Saver মানে; Wi-Fi-only/approval
  প্রয়োজন এমন নেটে popup না দেখিয়ে request skip হয়।

## বিভাগের জন্য বাছাই করা ছবি

| বিভাগ | ফাইল | SHA-256 |
|---|---|---|
| ঢাকা | `data/districts/dhaka_lalbagh_fort.webp` | `6773482f8fc8e994668eac7fa5393bee60ecddb831f857be86e807059b49ac17` |
| চট্টগ্রাম | `data/districts/chattogram_port.webp` | `3fd64fb347442bc7728f8a1a5cd0cadf7d15d5e2b11eb3c4666552dbc39f6316` |
| রাজশাহী | `data/districts/rajshahi_puthia_temple_mango_silk.webp` | `f81ec135424e8f8b1d690fec73c0a7d5bd7b670a24a83582a604fb4cfa854b39` |
| খুলনা | `data/districts/khulna_sundarbans.webp` | `fc25d25b347766adad171d10cf93601cb6c80ff994b3a1ed246a8a82fadc649c` |
| বরিশাল | `data/districts/barishal.webp` | `2e8e0d1e2ad172508d3d9ffc165d059fa182f969cce48404b236a0989553718b` |
| সিলেট | `data/districts/sylhet.webp` | `c623bc97d960199b1189265de3526fe93153c6b25dabdd0e85c37f0e3ec2e3da` |
| রংপুর | `data/districts/rangpur.webp` | `583736a65e58a1581a0f11055dfc44fa21e3a57a17caad8a62bbfd51c6abeb69` |
| ময়মনসিংহ | `data/districts/mymensingh.webp` | `670513715f1ec4cd6b017d3df2a994004428c4d6988efb28b4e6f6aa0b44ce91` |

## ছবির স্বচ্ছতা ও পুনঃব্যবহার পর্যালোচনা — ২০২৬-১২-৩১

নিচের তিনটি WebP ফাইলের bytes ও alpha metadata পরীক্ষা করা হয়েছে;
এটি ছবির দৃশ্যমান নকশা/উপযুক্ততার review, নতুন ছবি তৈরি বা প্রতিস্থাপন নয়।

| বিভাগ | ফাইল | স্বচ্ছতা | সিদ্ধান্ত |
|---|---|---|---|
| খুলনা | `data/districts/khulna_sundarbans.webp` | **স্বচ্ছ নয়** — WebP `VP8 ` lossy chunk; alpha channel নেই। গাছের ফাঁকসহ পটভূমি সাদা/opaque। | গাছের ফাঁক দিয়ে page background দেখানোর design হলে নতুন transparent-background ছবি দরকার। |
| সিলেট | `data/districts/sylhet.webp` | **স্বচ্ছ** — WebP `VP8X` alpha flag আছে। | চা-বাগানের illustration বিষয়ের সঙ্গে মানানসই; আপাতত নতুন ছবি দরকার নেই। |
| ময়মনসিংহ | `data/districts/mymensingh.webp` | **স্বচ্ছ** — WebP `VP8X` alpha flag আছে। | প্রাসাদ/ঐতিহাসিক স্থাপনার illustration হিসেবে গ্রহণযোগ্য; আপাতত নতুন ছবি দরকার নেই। |

- খুলনার বর্তমান ছবিতে সাদা পটভূমি থাকায় গাছের ফাঁক স্বচ্ছ নয়;
  শুধু file extension বা ছবির চারপাশের সাদা অংশ দেখে transparency
  ধরে নেওয়া যাবে না।
- সিলেট ও ময়মনসিংহের alpha channel আছে; দৃশ্যমান প্রান্তে
  antialiasing/halo আছে কি না, target background-এ UI review করা
  ভালো। নতুন ছবি বাধ্যতামূলক নয়।
- এই সিদ্ধান্তে কোনো image asset, hash, app code বা cache file
  পরিবর্তন করা হয়নি।

## আগের বিভাগের ছবি

আগে `assets/images/divisions/`-এ আলাদা ৮টি ছবি ছিল,
repo-তে যোগ হয়েছিল commit `fd26d73`-এ (২০২৬-১২-২১)।
২০২৬-১২-২৫ থেকে বিভাগের কাজ উপরের জেলার ছবি দিয়েই
চলবে বলে ওই ফোল্ডার সরিয়ে ফেলা হয়। আগের ফাইলগুলোর
SHA-256 ছিল:

- `dhaka.webp` `27e42ca4411da65efdab883b8042a1df264b77bae46f75deb90a642533056afc`
- `chattogram.webp` `e1a84a1e60e20aaf7eaaec9a938697cc58ccdd9e5343ae30e0d122b1a57e93e4`
- `rajshahi.webp` `4e648f7cee3cfdb7e4a1e0ed97114affc41d325778cc805f5d24c406f5b36965`
- `khulna.webp` `ee4a7ad6130ee4cddc170a24fe1c021bf5569346e1d358a12fec26d027b9ea0b`
- `barishal.webp` `bcbc7b0ecf7a59c7f330bb32c6177ba5c8f6391bef5df5c27bd58e7bc363be65`
- `sylhet.webp` `ece23d1e86a643df0a6b2b8ba2af82a685dfbc3287bac94cc49991ae0e568961`
- `rangpur.webp` `3c60ef5b745b3349563b6e12c283ca2225ff8c75de65b70ae310631b93426e36`
- `mymensingh.webp` `eafcadb2b60d86f92ede6c9154c7082e5dd52824f97b47afd2c71cbcc9963386`

## Tool-এর terms

- Meta AI consumer: https://www.facebook.com/legal/ai-terms
  পুনরায় যাচাই: ২০২৬-১২-৩১। Meta-র California AB 587
  Terms of Service Report (প্রকাশ: ২০২৬-১০-০১), Appendix D-তে
  Meta AIs Terms of Service-এর কার্যকর তারিখ ২০২৬-০৫-১৩।
  মূল Facebook পাতা login wall-এ আটকে থাকায় ওই সরকারি
  report-এ প্রকাশিত terms copy দিয়ে যাচাই করা হয়েছে।
  * Section 2.A: Prompt-এর ওপর ব্যবহারকারীর বিদ্যমান অধিকার
    থাকে; Prompt জমা দেওয়ার অধিকার/অনুমতি ব্যবহারকারীর থাকতে হবে।
  * Section 2.A-তে Output-এর মালিকানা বা বাণিজ্যিক পুনর্বিতরণের
    স্পষ্ট লাইসেন্স দেওয়া নেই। তাই শুধু এই consumer terms দেখে
    Quranix-এ Output বাণিজ্যিকভাবে পুনর্বিতরণের অনুমতি নিশ্চিত
    বলা যায় না।
  * Section 2.C ও 3.A: AI interaction/Content Meta service
    চালানো, রক্ষণাবেক্ষণ, উন্নতি, নিরাপত্তা ও policy enforcement-এ
    ব্যবহার/পর্যালোচনা হতে পারে।
  * Section 2.D: Output-এর নির্ভুলতা/উপযুক্ততা যাচাইয়ের দায়
    ব্যবহারকারীর; Section 5 অনুযায়ী third-party materials-এর
    অধিকারও আলাদা ঝুঁকি।
  * Section 4-এর Meta-র AI technology-র মালিকানা Output-এর
    মালিকানা বলে ধরে নেওয়া যাবে না।
  * Meta Model API-এর terms আলাদা: সেখানে Input/Output-এর
    অধিকার ব্যবহারকারীর বলে স্পষ্ট লেখা আছে এবং commercial
    use উদ্দেশ্য হিসেবে উল্লেখ আছে। কিন্তু এই ছবিগুলো consumer
    Meta AI দিয়ে তৈরি বলে নথিভুক্ত; API terms এগুলোর ক্ষেত্রে
    প্রযোজ্য ধরে নেওয়া যাবে না।
  সিদ্ধান্ত: Output-এর commercial redistribution permission
  নিশ্চিত নয়। ছবিগুলো আপাতত ব্যবহৃত হলেও অধিকার-নিশ্চয়তা
  না পাওয়া পর্যন্ত এটিকে আইনগতভাবে clear বলে চিহ্নিত করা যাবে না।
  Meta AI terms পরিবর্তন হতে পারে; release/redistribution-এর
  আগে আবার যাচাই করতে হবে।
- Gemini অ্যাপ (consumer): https://policies.google.com/terms
  যাচাই: ২০২৬-১২-২৫। terms কার্যকর ২০২৬-০৭-৩০ থেকে।
  এতে বলা আছে, Google-এর সার্ভিস দিয়ে তৈরি মৌলিক content-এর
  মালিকানা Google দাবি করবে না। এটি কেবল Google-এর ownership claim
  সম্পর্কে; ব্যবহারকারীর commercial use, public redistribution বা
  app-bundling-এর জন্য স্বতন্ত্র লাইসেন্স/অনুমতি দেয়—এমন প্রমাণ নয়।
- Gemini API / AI Studio:
  https://ai.google.dev/gemini-api/terms-archive/terms_11_20_25
  এই সংস্করণে বলা আছে, Google তৈরি content-এর মালিকানা
  দাবি করে না। ছবি অ্যাপে বানানো হলে API-এর terms প্রযোজ্য
  নাও হতে পারে।
