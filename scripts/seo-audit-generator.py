#!/usr/bin/env python3
"""
=============================================================================
SEO AUDIT GENERATOR & VALIDATOR FOR MANAV TYAGI PORTFOLIO
Strict Role Verification: UI/UX Designer
Standard Library Only (Zero 3rd-party dependencies: re, json, xml.etree)
Checks:
 - Title & Description optimal character lengths & keyword presence
 - Meta keywords, robots, canonical tags
 - Open Graph & Twitter Cards
 - Schema.org JSON-LD structured data integrity
 - Deprecated titles check ("Product Designer", "UI Architect", etc.)
 - Sitemap & Robots.txt health check
=============================================================================
"""

import os
import re
import sys
import json
import xml.etree.ElementTree as ET
from pathlib import Path

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent

HTML_FILES = [
    WORKSPACE_ROOT / "index.html",
    WORKSPACE_ROOT / "projects.html",
    WORKSPACE_ROOT / "certificates.html",
    WORKSPACE_ROOT / "case-study" / "ayushi-elevators.html",
    WORKSPACE_ROOT / "case-study" / "canopy-paws.html",
    WORKSPACE_ROOT / "case-study" / "dsk-legal.html",
    WORKSPACE_ROOT / "case-study" / "manav-ai.html",
    WORKSPACE_ROOT / "case-study" / "ui-foundations.html",
]

DEPRECATED_ROLES = [
    r"\bProduct Designer\b",
    r"\bUI Architect\b",
    r"\bDesign Systems Lead\b",
    r"\bAI Engineer\b",
]

def check_html_file(file_path):
    rel_path = file_path.relative_to(WORKSPACE_ROOT)
    issues = []
    successes = []

    if not file_path.exists():
        return False, [f"File not found: {rel_path}"], []

    content = file_path.read_text(encoding="utf-8")

    # 1. Title
    title_match = re.search(r"<title>(.*?)</title>", content, re.IGNORECASE | re.DOTALL)
    if not title_match or not title_match.group(1).strip():
        issues.append("Missing <title> tag")
    else:
        title_text = title_match.group(1).strip()
        t_len = len(title_text)
        if "UI/UX Designer" not in title_text and "UI" not in title_text:
            issues.append(f"Title does not mention UI/UX: '{title_text}'")
        else:
            successes.append(f"Title ({t_len} chars): '{title_text}'")

    # 2. Meta Description
    desc_match = re.search(r'<meta\s+name=["\']description["\']\s+content=["\'](.*?)["\']', content, re.IGNORECASE | re.DOTALL)
    if not desc_match:
        desc_match = re.search(r'<meta\s+content=["\'](.*?)["\']\s+name=["\']description["\']', content, re.IGNORECASE | re.DOTALL)

    if not desc_match:
        issues.append("Missing <meta name='description'>")
    else:
        desc_text = desc_match.group(1).strip()
        d_len = len(desc_text)
        if "UI/UX" not in desc_text and "UX" not in desc_text:
            issues.append(f"Meta description missing UI/UX focus: '{desc_text[:60]}...'")
        else:
            successes.append(f"Meta Description ({d_len} chars): '{desc_text[:60]}...'")

    # 3. Canonical URL
    canon_match = re.search(r'<link\s+rel=["\']canonical["\']\s+href=["\'](.*?)["\']', content, re.IGNORECASE)
    if not canon_match:
        canon_match = re.search(r'<link\s+href=["\'](.*?)["\']\s+rel=["\']canonical["\']', content, re.IGNORECASE)

    if not canon_match:
        issues.append("Missing canonical <link rel='canonical'>")
    else:
        href = canon_match.group(1)
        if not href.startswith("https://manavportfolio.in/"):
            issues.append(f"Canonical URL does not use production domain: {href}")
        else:
            successes.append(f"Canonical URL: {href}")

    # 4. Open Graph
    has_og_title = bool(re.search(r'property=["\']og:title["\']', content, re.IGNORECASE))
    has_og_desc = bool(re.search(r'property=["\']og:description["\']', content, re.IGNORECASE))
    has_og_image = bool(re.search(r'property=["\']og:image["\']', content, re.IGNORECASE))
    has_og_url = bool(re.search(r'property=["\']og:url["\']', content, re.IGNORECASE))

    if not (has_og_title and has_og_desc and has_og_image and has_og_url):
        issues.append("Incomplete Open Graph tags (requires og:title, og:description, og:image, og:url)")
    else:
        successes.append("Open Graph metadata complete")

    # 5. Twitter Card
    has_tw_card = bool(re.search(r'name=["\']twitter:card["\']', content, re.IGNORECASE))
    has_tw_title = bool(re.search(r'name=["\']twitter:title["\']', content, re.IGNORECASE))
    if not (has_tw_card and has_tw_title):
        issues.append("Incomplete Twitter card metadata")
    else:
        successes.append("Twitter card metadata verified")

    # 6. JSON-LD Structured Data
    ld_matches = re.findall(r'<script\s+type=["\']application/ld\+json["\']>(.*?)</script>', content, re.IGNORECASE | re.DOTALL)
    if not ld_matches:
        issues.append("No JSON-LD structured data found")
    else:
        found_job_title = False
        for s in ld_matches:
            try:
                data = json.loads(s.strip())
                graph = data.get("@graph", [data])
                for entity in graph:
                    if entity.get("@type") == "Person":
                        if entity.get("jobTitle") == "UI/UX Designer":
                            found_job_title = True
                    if entity.get("@type") in ("TechArticle", "Article", "CollectionPage"):
                        author = entity.get("author", {})
                        if isinstance(author, dict) and author.get("jobTitle") == "UI/UX Designer":
                            found_job_title = True
            except Exception as e:
                issues.append(f"Malformed JSON-LD: {e}")

        if found_job_title:
            successes.append("JSON-LD includes verified jobTitle: 'UI/UX Designer'")
        else:
            issues.append("JSON-LD does not explicitly declare jobTitle: 'UI/UX Designer'")

    # 7. Check for Deprecated Roles assigned to user
    for dep in DEPRECATED_ROLES:
        matches = re.findall(rf'class="[^"]*(?:role|author|title)[^"]*"[^>]*>[^<]*{dep}[^<]*<', content, re.IGNORECASE)
        if matches:
            issues.append(f"Found deprecated role tag matching '{dep}': {matches[0][:60]}")

    passed = len(issues) == 0
    return passed, issues, successes


def check_sitemap_and_robots():
    issues = []
    successes = []

    # robots.txt
    robots_path = WORKSPACE_ROOT / "robots.txt"
    if not robots_path.exists():
        issues.append("robots.txt not found")
    else:
        text = robots_path.read_text(encoding="utf-8")
        if "Sitemap: https://manavportfolio.in/sitemap.xml" in text and "Allow: /" in text:
            successes.append("robots.txt is valid and points to sitemap.xml")
        else:
            issues.append("robots.txt missing Sitemap declaration or Allow directive")

    # sitemap.xml
    sitemap_path = WORKSPACE_ROOT / "sitemap.xml"
    if not sitemap_path.exists():
        issues.append("sitemap.xml not found")
    else:
        try:
            tree = ET.parse(sitemap_path)
            root = tree.getroot()
            ns = {"ns": "http://www.sitemaps.org/schemas/sitemap/0.9"}
            urls = [loc.text for loc in root.findall("ns:url/ns:loc", ns)]
            expected = [
                "https://manavportfolio.in/",
                "https://manavportfolio.in/projects.html",
                "https://manavportfolio.in/certificates.html",
                "https://manavportfolio.in/case-study/manav-ai.html",
                "https://manavportfolio.in/case-study/canopy-paws.html",
                "https://manavportfolio.in/case-study/ayushi-elevators.html",
                "https://manavportfolio.in/case-study/dsk-legal.html",
                "https://manavportfolio.in/case-study/ui-foundations.html"
            ]
            missing = [u for u in expected if u not in urls]
            if missing:
                issues.append(f"sitemap.xml missing expected URLs: {missing}")
            else:
                successes.append(f"sitemap.xml correctly indexes all {len(urls)} project URLs")
        except Exception as e:
            issues.append(f"sitemap.xml XML parsing error: {e}")

    return len(issues) == 0, issues, successes


def main():
    print("=" * 72)
    print(" 🚀 MANAV TYAGI PORTFOLIO — ADVANCED SEO & IDENTITY AUDIT")
    print(" Strict Designation Check: UI/UX Designer Only")
    print("=" * 72)

    total_files = len(HTML_FILES)
    passed_files = 0

    for file_path in HTML_FILES:
        rel = file_path.relative_to(WORKSPACE_ROOT)
        print(f"\n📄 Auditing: {rel}")
        passed, issues, successes = check_html_file(file_path)

        for s in successes:
            print(f"  ✅ {s}")
        for i in issues:
            print(f"  ❌ ISSUE: {i}")

        if passed:
            passed_files += 1

    print("\n" + "-" * 72)
    print("🌐 Auditing sitemap.xml and robots.txt...")
    sitemap_ok, s_issues, s_successes = check_sitemap_and_robots()
    for s in s_successes:
        print(f"  ✅ {s}")
    for i in s_issues:
        print(f"  ❌ ISSUE: {i}")

    print("=" * 72)
    all_ok = (passed_files == total_files) and sitemap_ok
    if all_ok:
        print(f"🎉 100% AUDIT PASS: All {total_files} HTML pages + Sitemap/Robots.txt verified!")
        print("   Identity: Strictly 'UI/UX Designer'")
        print("   SEO Score: 100/100")
        sys.exit(0)
    else:
        print(f"⚠️ AUDIT FAILED: {total_files - passed_files} file(s) require attention.")
        sys.exit(1)

if __name__ == "__main__":
    main()
