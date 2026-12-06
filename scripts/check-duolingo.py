#!/usr/bin/env python3
"""Validate portfolio content, generated HTML, and local links without dependencies."""

import argparse
import hashlib
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]


class Document(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.elements = []
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        self.elements.append((tag, dict(attrs)))

    def tags(self, tag):
        return [attrs for name, attrs in self.elements if name == tag]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("build", type=Path, help="Hugo build destination")
    args = parser.parse_args()
    build = args.build.resolve()
    documents = {}
    checks = 0
    failures = []
    routes = []

    def check(condition, description):
        nonlocal checks
        checks += 1
        if not condition:
            failures.append(description)

    def document(path):
        if path not in documents:
            documents[path] = Document(path.read_text())
        return documents[path]

    statuses = {"Concept", "In Production", "Ready to Publish", "Published"}
    content = {}
    for lang in ("en", "zh"):
        content[lang] = {}
        for file in (ROOT / "content" / lang / "duolingo" / "work").glob("*/index.md"):
            move = json.JSONDecoder().raw_decode(file.read_text())[0]
            number = move["move_number"]
            check(number not in content[lang], f"Duplicate MOVE {number} in {lang}")
            content[lang][number] = move
            check(move["status"] in statuses, f"Invalid status: {file}")
            check(move["hashtags"][:2] == ["#DuoToMove", "#DuolingoChess"], f"Hashtags: {file}")
            for key in ("summary", "objective", "challenge", "insight", "idea", "execution", "results_summary", "learnings", "next_experiment"):
                check(bool(move.get(key)), f"Missing {key}: {file}")
            if move["video"]:
                check(bool(move.get("cover") and move.get("captions")), f"Media metadata: {file}")
                for path in [move["video"], move["cover"]] + [c["src"] for c in move["captions"]]:
                    check((build / path.lstrip("/")).is_file(), f"Missing media: {path}")
            else:
                check(not move["cover"], f"Concept has a misleading cover: {file}")
            if move["status"] == "Published":
                check(bool(move.get("published_at") and move.get("distribution")), f"Publication evidence: {file}")
            prefix = "/zh" if lang == "zh" else ""
            routes.append(f"{prefix}/duolingo/work/{file.parent.name}/")
        prefix = "/zh" if lang == "zh" else ""
        routes += [f"{prefix}/duolingo/", f"{prefix}/duolingo/strategy/", f"{prefix}/duolingo/lab/"]

    check(set(content["en"]) == set(content["zh"]), "MOVE translation coverage")
    for number, move in content["en"].items():
        translated = content["zh"][number]
        check(move["translationKey"] == translated["translationKey"], f"Translation identity MOVE {number}")
        check(move["status"] == translated["status"], f"Translation status MOVE {number}")

    for route in routes:
        file = build / route.lstrip("/") / "index.html"
        check(file.is_file(), f"Missing route: {route}")
        if not file.is_file():
            continue
        doc = document(file)
        html = file.read_text()
        check(len(doc.tags("h1")) == 1, f"One h1: {route}")
        check("#DuoToMove" in html, f"Series identity: {route}")
        check(len(doc.tags("main")) == 1, f"Main landmark: {route}")
        links = doc.tags("link")
        check(any(a.get("rel") == "canonical" and a.get("href") == "https://me.kevintao1024.com" + route for a in links), f"Canonical: {route}")
        check(len([a for a in links if a.get("rel") == "alternate"]) == 3, f"Language alternates: {route}")
        check(any(a.get("name") == "description" and a.get("content") for a in doc.tags("meta")), f"Description: {route}")
        check(any(a.get("property") == "og:image" and a.get("content") == "https://me.kevintao1024.com/duolingo/media/social-share.png" for a in doc.tags("meta")), f"Open Graph: {route}")
        check(any(a.get("href") == "mailto:taokevin1024@gmail.com" for a in doc.tags("a")), f"Contact: {route}")
        for image in doc.tags("img"):
            check(bool(image.get("alt")), f"Image alt: {route}")
            check(bool(image.get("width") and image.get("height")), f"Image dimensions: {route}")
        for video in doc.tags("video"):
            check(not video.get("src") and bool(video.get("data-src")), f"Click-to-load video: {route}")
            check("controls" in video and "playsinline" in video, f"Native inline controls: {route}")
            check(video.get("preload") == "none" and "autoplay" not in video, f"No preload/autoplay: {route}")
        for tag, attrs in doc.elements:
            url = attrs.get("href") if tag in ("a", "link") else attrs.get("src") if tag in ("img", "script", "track") else None
            if not url:
                continue
            parsed = urlsplit(url)
            if parsed.scheme or parsed.netloc:
                continue
            check(url != "#", f"Placeholder link: {route}")
            path = unquote(parsed.path)
            target = build / path.lstrip("/") if path.startswith("/") else file.parent / path
            if target.is_dir():
                target /= "index.html"
            check(target.is_file(), f"Missing local target {url} on {route}")
            if parsed.fragment and target.is_file() and target.suffix == ".html":
                identifiers = {a.get("id") for _, a in document(target).elements}
                check(unquote(parsed.fragment) in identifiers, f"Missing anchor {url} on {route}")

    provenance = json.loads((ROOT / "docs/duolingo-media-provenance.json").read_text())
    check(hashlib.sha256((build / "duolingo/media/move-01.mp4").read_bytes()).hexdigest() == provenance["source_sha256"], "Video matches recorded source SHA-256")
    result = {"status": "FAIL" if failures else "PASS", "checks": checks, "pages": len(routes), "failures": failures, "routes": routes}
    print(json.dumps(result, ensure_ascii=False, indent=2))
    raise SystemExit(bool(failures))


if __name__ == "__main__":
    main()
