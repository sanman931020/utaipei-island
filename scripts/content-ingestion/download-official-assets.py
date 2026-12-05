import os
import json
import urllib.request
import ssl

BASE_DIR = r"c:\Users\53M\Desktop\北市大AI島\utaipei-island"
DOCS_DIR = os.path.join(BASE_DIR, "assets-source", "official-documents")
MAPS_DIR = os.path.join(BASE_DIR, "assets-source", "campus-references")
BRAND_DIR = os.path.join(BASE_DIR, "public", "branding")

os.makedirs(DOCS_DIR, exist_ok=True)
os.makedirs(MAPS_DIR, exist_ok=True)
os.makedirs(BRAND_DIR, exist_ok=True)

ORIENTATION_FILES = [
    ("01_life_safety.pptx", "https://service.utaipei.edu.tw/var/file/34/1034/img/2040/667727040.pptx"),
    ("02_extracurricular_clubs.pptx", "https://service.utaipei.edu.tw/var/file/34/1034/img/2040/871842228.pptx"),
    ("03_health_promotion.pptx", "https://service.utaipei.edu.tw/var/file/34/1034/img/2040/456995024.pptx"),
    ("04_student_council.pdf", "https://service.utaipei.edu.tw/var/file/34/1034/img/2040/296740677.pdf"),
    ("05_academic_affairs.pptx", "https://service.utaipei.edu.tw/var/file/34/1034/img/2040/141216133.pptx"),
    ("06_general_education.pptx", "https://service.utaipei.edu.tw/var/file/34/1034/img/2040/152519649.pptx"),
    ("07_teacher_education.pptx", "https://service.utaipei.edu.tw/var/file/34/1034/img/2040/494772143.pptx"),
    ("08_teaching_development.pptx", "https://service.utaipei.edu.tw/var/file/34/1034/img/2040/878304727.pptx"),
    ("09_library.pdf", "https://service.utaipei.edu.tw/var/file/34/1034/img/2040/320890728.pdf"),
    ("10_school_anthem.pptx", "https://service.utaipei.edu.tw/var/file/34/1034/img/1992/288509895.pptx"),
    ("11_counseling_center.pdf", "https://service.utaipei.edu.tw/var/file/34/1034/img/2040/225020700.pdf"),
    ("12_computer_center.mp4", "https://service.utaipei.edu.tw/var/file/34/1034/img/2040/625410076.mp4"),
    ("13_campus_safety.pptx", "https://service.utaipei.edu.tw/var/file/34/1034/img/2040/402539195.pptx"),
]

CAMPUS_MAPS = [
    ("boai_map_2d.png", "https://www.utaipei.edu.tw/var/file/0/1000/img/223/923027633.png"),
    ("boai_map_3d.jpg", "https://www.utaipei.edu.tw/var/file/0/1000/img/223/255871239.jpg"),
    ("tianmu_map_2d.jpg", "https://www.utaipei.edu.tw/var/file/0/1000/img/205/tpecmap.jpg"),
    ("tianmu_map_3d.jpg", "https://www.utaipei.edu.tw/var/file/0/1000/img/223/202932608.jpg"),
    ("boai_traffic.jpg", "https://www.utaipei.edu.tw/var/file/0/1000/img/205/map.jpg"),
    ("tianmu_traffic.jpg", "https://www.utaipei.edu.tw/var/file/0/1000/img/205/map-20160902.jpg"),
]

BRANDING_FILES = [
    ("utaipei_emblem_112.png", "https://sec.utaipei.edu.tw/var/file/9/1009/pictures/499/m/mczh-tw700x700_large23367_643357330701.png"),
    ("utaipei_flag_112.png", "https://sec.utaipei.edu.tw/var/file/9/1009/pictures/499/m/mczh-tw700x700_large23383_390461030702.png"),
    ("utaipei_logo_horizontal_112.png", "https://sec.utaipei.edu.tw/var/file/9/1009/pictures/499/m/mczh-tw700x700_large23389_644786630703.png"),
    ("utaipei_service_logo.png", "https://service.utaipei.edu.tw/var/file/34/1034/img/1931/740205573.png"),
]

ctx = ssl.create_default_context()
headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}

def download_list(items, target_dir):
    results = []
    for filename, url in items:
        dest = os.path.join(target_dir, filename)
        if os.path.exists(dest) and os.path.getsize(dest) > 0:
            results.append((filename, "cached", os.path.getsize(dest)))
            continue
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, context=ctx, timeout=45) as resp:
                data = resp.read()
                with open(dest, "wb") as f:
                    f.write(data)
                results.append((filename, "downloaded", len(data)))
        except Exception as e:
            results.append((filename, f"error: {e}", 0))
    return results

print("=== ORIENTATION DOCS ===")
for r in download_list(ORIENTATION_FILES, DOCS_DIR):
    print(r)

print("=== CAMPUS MAPS ===")
for r in download_list(CAMPUS_MAPS, MAPS_DIR):
    print(r)

print("=== BRANDING ===")
for r in download_list(BRANDING_FILES, BRAND_DIR):
    print(r)
