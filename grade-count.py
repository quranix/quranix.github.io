
import os, re, glob
from collections import Counter, defaultdict

base = r"C:\Users\Dipu\OneDrive\Documents\GitHub\Quranix\js\hadith"
if not os.path.exists(base):
    base = r"C:\Users\Dipu\OneDrive\Documents\quranix"

collections = ["abudawud", "bukhari", "ibnmajah", "muslim", "nasai", "tirmidhi"]

all_graders = Counter()
all_grades = Counter()
hadith_with_grades = 0
total_hadith = 0

for col in collections:
    folder = os.path.join(base, col)
    if not os.path.exists(folder):
        # Try big file
        big_file = os.path.join(base, f"{col}.js")
        if not os.path.exists(big_file):
            print(f"{col} not found")
            continue
        # Scan big file
        files = [big_file]
    else:
        files = glob.glob(os.path.join(folder, "chapter-*.js"))
    
    col_graders = Counter()
    col_grades = Counter()
    col_hadith_with = 0
    col_total = 0
    
    for fpath in files:
        with open(fpath, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
        # Count hadithnumber
        col_total += content.count('"hadithnumber"')
        # Find grades
        # Pattern: "graded_by": "xxx" and "grade": "xxx"
        graders = re.findall(r'"graded_by"\s*:\s*"([^"]+)"', content)
        grades = re.findall(r'"grade"\s*:\s*"([^"]+)"', content)
        for g in graders:
            col_graders[g] += 1
            all_graders[g] += 1
        for gr in grades:
            col_grades[gr] += 1
            all_grades[gr] += 1
        # Count hadith with at least one grade
        # Find hadith blocks with grades array non-empty: "grades": [
        # Simple: count "grades": [ followed by not ]
        # Use regex for "grades": [ with content
        hadith_blocks = re.findall(r'"grades"\s*:\s*\[([^\]]+)\]', content)
        for block in hadith_blocks:
            if block.strip():
                col_hadith_with += 1
    
    total_hadith += col_total
    hadith_with_grades += col_hadith_with
    
    print(f"\n{col.upper()}:")
    print(f"  Total hadith: {col_total}, with grades: {col_hadith_with}")
    print(f"  Top graders: {col_graders.most_common(5)}")
    print(f"  Top grades: {col_grades.most_common(5)}")

print("\n" + "="*60)
print("OVERALL GRADING SUMMARY")
print("="*60)
print(f"Total hadith: {total_hadith}")
print(f"Hadith with grades: {hadith_with_grades}")
print(f"\nTotal unique graders: {len(all_graders)}")
for grader, cnt in all_graders.most_common(20):
    print(f"  {grader}: {cnt} gradings")
print(f"\nTotal unique grade values: {len(all_grades)}")
for grade, cnt in all_grades.most_common(20):
    print(f"  {grade}: {cnt} times")
