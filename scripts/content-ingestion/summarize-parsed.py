import glob
import json
import os

parsed_dir = os.path.join("utaipei-island", "assets-source", "official-documents", "parsed")
if not os.path.exists(parsed_dir):
    parsed_dir = os.path.join("assets-source", "official-documents", "parsed")

files = sorted(glob.glob(os.path.join(parsed_dir, "*.json")))
out_lines = []

for fpath in files:
    fname = os.path.basename(fpath)
    with open(fpath, "r", encoding="utf-8") as f:
        data = json.load(f)
    out_lines.append(f"=== {fname} (slides: {len(data)}) ===")
    for idx, slide in enumerate(data, 1):
        texts = []
        if isinstance(slide, dict):
            for k in ("title", "text", "texts", "notes", "content"):
                v = slide.get(k)
                if isinstance(v, str) and v.strip():
                    texts.append(v.strip())
                elif isinstance(v, list):
                    for item in v:
                        if isinstance(item, str) and item.strip():
                            texts.append(item.strip())
        elif isinstance(slide, str):
            texts.append(slide.strip())
        joined = " | ".join(texts).replace("\n", " ")
        if len(joined) > 320:
            joined = joined[:320] + "..."
        out_lines.append(f"  [S{idx}] {joined}")

out_path = os.path.join(os.path.dirname(parsed_dir), "parsed_summary.txt")
with open(out_path, "w", encoding="utf-8") as f:
    f.write("\n".join(out_lines))
print(f"Wrote {len(out_lines)} lines to {out_path}")
