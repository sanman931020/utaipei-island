import os
import zipfile
import xml.etree.ElementTree as ET
import json
import re

DOCS_DIR = r"c:\Users\53M\Desktop\北市大AI島\utaipei-island\assets-source\official-documents"
OUT_DIR = r"c:\Users\53M\Desktop\北市大AI島\utaipei-island\assets-source\official-documents\parsed"
os.makedirs(OUT_DIR, exist_ok=True)

NS = {"a": "http://schemas.openxmlformats.org/drawingml/2006/main"}

def extract_pptx_text(path):
    slides = []
    with zipfile.ZipFile(path, "r") as z:
        slide_names = [n for n in z.namelist() if re.match(r"ppt/slides/slide\d+\.xml$", n)]
        slide_names.sort(key=lambda s: int(re.search(r"slide(\d+)\.xml", s).group(1)))
        for sname in slide_names:
            num = int(re.search(r"slide(\d+)\.xml", sname).group(1))
            xml_data = z.read(sname)
            root = ET.fromstring(xml_data)
            texts = []
            for p in root.findall(".//a:p", NS):
                runs = [t.text for t in p.findall(".//a:t", NS) if t.text]
                line = "".join(runs).strip()
                if line:
                    texts.append(line)
            slides.append({"slide": num, "lines": texts})
    return slides

summary = {}
for fname in sorted(os.listdir(DOCS_DIR)):
    if fname.endswith(".pptx"):
        fpath = os.path.join(DOCS_DIR, fname)
        try:
            slides = extract_pptx_text(fpath)
            out_path = os.path.join(OUT_DIR, fname.replace(".pptx", ".json"))
            with open(out_path, "w", encoding="utf-8") as f:
                json.dump(slides, f, ensure_ascii=False, indent=2)
            summary[fname] = {"slides_count": len(slides), "status": "ok"}
        except Exception as e:
            summary[fname] = {"status": f"error: {e}"}

print(json.dumps(summary, ensure_ascii=False, indent=2))
