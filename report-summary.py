
import os, glob

base = r"C:\Users\Dipu\OneDrive\Documents\GitHub\Quranix\js\hadith"
if not os.path.exists(base):
    base = r"C:\Users\Dipu\OneDrive\Documents\quranix"

print("QURANIX HADITH REPORT SUMMARY")
print("="*60)

collections = ["abudawud", "bukhari", "ibnmajah", "muslim", "nasai", "tirmidhi"]
total_hadith = 0
total_chapters = 0
total_size = 0

for col in collections:
    folder = os.path.join(base, col)
    if not os.path.exists(folder):
        print(f"{col}: NOT FOUND")
        continue
    chapter_files = glob.glob(os.path.join(folder, "chapter-*.js"))
    size = sum(os.path.getsize(f) for f in chapter_files) / (1024*1024)
    # Count hadith in each file via hadithnumber occurrences
    count = 0
    for cf in chapter_files:
        with open(cf, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
            count += content.count('"hadithnumber"')
    print(f"{col:12} : {count:5} hadith, {len(chapter_files):3} chapters, {size:5.2f} MB")
    total_hadith += count
    total_chapters += len(chapter_files)
    total_size += size

print("-"*60)
print(f"TOTAL        : {total_hadith} hadith, {total_chapters} chapters, {total_size:.2f} MB")
print("="*60)
print(f"Reports: quranix-report.json + quranix-report.txt in {base}")
