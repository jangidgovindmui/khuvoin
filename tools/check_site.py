"""Check the static site from a Git checkout using only the Python standard library."""

import hashlib
import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
PAGES = sorted(ROOT.glob("*.html"))
SOURCES = sorted((ROOT / "src").rglob("*.*"))
errors = []
references = 0


def check_url(source, url, base=ROOT):
    """Resolve local URLs like a browser, ignoring fragments and cache keys."""
    global references
    parts = urlsplit(url)
    if parts.scheme or parts.netloc or not parts.path:
        return
    name = unquote(parts.path)
    target = ((ROOT if name.startswith("/") else base) / name.lstrip("/")).resolve()
    if name.endswith("/"):
        target /= "index.html"
    references += 1
    if ROOT not in target.parents or not target.is_file():
        errors.append(f"{source.name} refers to missing {url}")


class PageLinks(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.source = source

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in {"href", "poster", "src"} and value:
                check_url(self.source, value)


def quoted(text):
    return re.findall(r"""['"]([^'"]+)['"]""", text)


def read(path):
    return path.read_text(encoding="utf-8")


def entries(path, pattern):
    match = re.search(pattern, read(path), re.S)
    if not match or not quoted(match.group(1)):
        errors.append(f"Could not read the asset list in {path.name}")
        return []
    return quoted(match.group(1))


def check_files():
    files = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT)
    seen = {}
    for filename in files.decode().split("\0"):
        if not filename:
            continue
        path = ROOT / filename
        if not path.is_file():
            errors.append(f"Tracked file missing from checkout: {filename}")
            continue
        digest = hashlib.sha256(path.read_bytes()).digest()
        if digest in seen:
            errors.append(f"Identical files: {seen[digest]} and {filename}")
        seen[digest] = filename
    return len(seen)


def check_sources():
    # ES imports and import.meta.url resolve against the module. URLs assigned
    # directly to element attributes resolve against the containing HTML page.
    imports = re.compile(
        r"""(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)"""
        r"""['"](\.{1,2}/[^'"]+)['"]"""
    )
    for source in PAGES + SOURCES:
        text = read(source)
        if source.suffix == ".html":
            PageLinks(source).feed(text)
        for name in imports.findall(text):
            check_url(source, name, source.parent)
        for name, origin in re.findall(
            r"""new URL\(\s*['"](\.{1,2}/[^'"]+)['"],\s*([\w.]+)""", text
        ):
            check_url(source, name, source.parent if origin == "import.meta.url" else ROOT)
        for name in re.findall(r"""url\(\s*['"]?([^'")\s]+)""", text):
            if source.suffix == ".css":
                check_url(source, name, source.parent)
        for name in re.findall(r"""\.(?:href|src)\s*=\s*['"](\./[^'"]+)['"]""", text):
            if not name.endswith("/"):
                check_url(source, name)


def check_catalogue():
    library = ROOT / "src/library"
    materials = ROOT / "src/reader/material-sources.js"
    pdfs = entries(materials, r"localPublicPdfs\s*=\s*new Map\(\[(.*?)\]\)")
    for name in pdfs[1::2]:
        check_url(materials, name, ROOT / "assets/study-pdfs")
    photos = library / "edu-library-explore.mjs"
    for name in entries(photos, r"licensedPhotoFiles\s*=\s*\{(.*?)\}")[1::2]:
        check_url(photos, name, ROOT / "assets/university-identity")
    courses = library / "edu-browse.mjs"
    for slug in entries(courses, r"courseImages\s*=\s*new Set\(\[(.*?)\]\)"):
        check_url(courses, f"./assets/courses/{slug}.svg")


def check_pwa():
    manifest = ROOT / "manifest.json"
    data = json.loads(read(manifest))
    check_url(manifest, data["start_url"])
    for image in data["icons"] + data["screenshots"]:
        check_url(manifest, image["src"])
    worker = ROOT / "sw.js"
    shell = entries(worker, r"const SHELL\s*=\s*\[(.*?)\]")
    if len(set(shell)) != len(shell):
        errors.append("Duplicate path in the offline cache")
    for url in shell:
        check_url(worker, url)
    for path in (ROOT / "src/home").iterdir():
        url = "./" + path.relative_to(ROOT).as_posix()
        if path.is_file() and url not in shell:
            errors.append(f"Homepage file missing from the offline cache: {url}")
    maintenance = ROOT / "maintenance-sw.js"
    for url in entries(maintenance, r"const notices\s*=\s*\[(.*?)\]"):
        check_url(maintenance, url)
    return len(shell)


if __name__ == "__main__":
    count = check_files()
    check_sources()
    check_catalogue()
    cache_size = check_pwa()
    if errors:
        sys.exit("\n".join(sorted(set(errors))))
    print(f"OK | {count} unique files | {len(PAGES)} pages | "
          f"{references} local references | {cache_size} offline entries")
