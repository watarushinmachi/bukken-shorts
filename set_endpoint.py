#!/usr/bin/env python3
"""Apps Script の /exec URL を index.html に埋め込んで push する。

    python3 set_endpoint.py https://script.google.com/macros/s/xxxx/exec
"""
import re, subprocess, sys, pathlib

if len(sys.argv) != 2 or not sys.argv[1].startswith("https://script.google.com/"):
    sys.exit("使い方: python3 set_endpoint.py <Apps Script の /exec URL>")

url = sys.argv[1].strip()
here = pathlib.Path(__file__).parent
page = here / "index.html"
src = page.read_text(encoding="utf-8")
new, n = re.subn(r'const ENDPOINT = "[^"]*";', 'const ENDPOINT = "%s";' % url, src, count=1)
if n != 1:
    sys.exit("index.html の ENDPOINT 行が見つかりません")

page.write_text(new, encoding="utf-8")
subprocess.run(["git", "-C", str(here), "add", "index.html"], check=True)
subprocess.run(["git", "-C", str(here), "commit", "-m", "送信先を設定"], check=True)
subprocess.run(["git", "-C", str(here), "push"], check=True)
print("反映しました。1〜2分でページに出ます。")
