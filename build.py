#!/usr/bin/env python3
"""Build the M-524 SEWA Line 7A/7B 3D model into one self-contained HTML file.

    python build.py            ->  dist/index.html  (the website) + dist/version.json (build stamp)
                                   dist/M524-SEWA-Line7-3D-Model-RevNN-DD-MM-YY.html  (same file, for download)

What it does
  1. Takes the page layout in src/index.html and puts every {{include:...}} file in its place
     (styles, three.js, the model data and the code modules, in the order listed there).
  2. Reads EVERY progress file in progress/ (.json saved with "Download progress file", or a whole
     model saved with "Save model with progress" .html), merges them and writes the result into the page.
     Nothing is overwritten: an entry stays unless a later delete of that same entry is recorded.
  3. Puts config/sheet-link.json into the page (daily progress sheet link; empty = not used).

Only the Python standard library is used. Any problem stops the build with a message, so a bad upload
never replaces the website that is already published.
"""
import datetime
import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")
PROG = os.path.join(ROOT, "progress")
CONF = os.path.join(ROOT, "config")
DIST = os.path.join(ROOT, "dist")
ACTS = ("EXC", "PIPE", "BF")


def fail(msg):
    print("BUILD STOPPED: " + msg)
    sys.exit(1)


def read(path):
    with open(path, encoding="utf-8-sig") as f:
        return f.read()


def include(rel):
    p = os.path.join(SRC, rel)
    if not os.path.isfile(p):
        fail("src/" + rel + " is listed in src/index.html but the file is missing.")
    t = read(p).replace("\r\n", "\n")
    return t[:-1] if t.endswith("\n") else t       # each file ends with one newline that is not part of the page


def page_json(obj):
    """Compact JSON, safe inside a <script> tag (same form the page writes itself)."""
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")


# ---------------------------------------------------------------- progress files
def from_html(text, name):
    out = {}
    for key, sid in (("pipeline", "progdata"), ("chambers", "chkdata")):
        m = re.search(r'<script id="' + sid + r'" type="application/json">([\s\S]*?)</script>', text)
        if m:
            try:
                out[key] = json.loads(m.group(1))
            except ValueError as e:
                fail("progress/" + name + ": the " + sid + " block cannot be read (" + str(e) + ").")
    if not out:
        fail("progress/" + name + " is not a saved copy of the model (no progress inside).")
    return out


def load_progress():
    files = sorted(glob.glob(os.path.join(PROG, "*.json")) + glob.glob(os.path.join(PROG, "*.html")))
    sets = []
    for p in files:
        name = os.path.basename(p)
        text = read(p)
        if name.lower().endswith(".html"):
            d = from_html(text, name)
        else:
            try:
                d = json.loads(text)
            except ValueError as e:
                fail("progress/" + name + " is not valid JSON (" + str(e) + "). Upload the file exactly as downloaded.")
            if not isinstance(d, dict) or not ("pipeline" in d or "chambers" in d):
                fail("progress/" + name + " is not a progress file from the model.")
        pl, ck = d.get("pipeline") or {}, d.get("chambers") or {}
        if not isinstance(pl.get("entries", []), list) or not isinstance(ck.get("data", {}), dict):
            fail("progress/" + name + " has an unexpected layout.")
        sets.append((name, pl, ck))
    return sets


def stamp(x):
    return (x or {}).get("stamp") or ""


def pl_empty(s):
    return not (s.get("entries") or s.get("del") or s.get("sheet"))


def merge_pipeline(A, B):
    """Same rule as the page (pgMerge): typed entries by id, the later change wins, a delete wins over
    an older version; daily-sheet rows per activity from the later sheet read."""
    if pl_empty(A):
        return B
    if pl_empty(B):
        return A
    newer, older = (B, A) if stamp(B) >= stamp(A) else (A, B)
    out = {"stamp": max(stamp(A), stamp(B)) or None, "entries": [], "sheet": {}, "del": {}}
    for s in (A, B):
        for i, t in (s.get("del") or {}).items():
            if t and t > out["del"].get(i, ""):
                out["del"][i] = t
    best = {}
    for s in (older, newer):
        for e in s.get("entries") or []:
            if e.get("src") == "sheet":
                continue
            t = e.get("t") or stamp(s)
            if e.get("id") not in best or t >= best[e["id"]][1]:
                best[e.get("id")] = (e, t)
    win = {}
    for a in ACTS:
        sa, sb = (older.get("sheet") or {}).get(a), (newer.get("sheet") or {}).get(a)
        if sa and sb:
            w = newer if (sb.get("stamp") or "") >= (sa.get("stamp") or "") else older
        elif sb or sa:
            w = newer if sb else older
        else:
            w = newer
        win[a] = w
        if (w.get("sheet") or {}).get(a):
            out["sheet"][a] = w["sheet"][a]
    seen = set()
    for s in (newer, older):
        for e in s.get("entries") or []:
            if e.get("src") == "sheet":
                if win.get(e.get("act")) is s:
                    out["entries"].append(e)
                continue
            i = e.get("id")
            if i in seen:
                continue
            seen.add(i)
            be, bt = best[i]
            if i in out["del"] and out["del"][i] >= bt:
                continue
            out["entries"].append(be)
    for i in list(out["del"]):
        if i in best and best[i][1] > out["del"][i]:
            del out["del"][i]
    return out


def merge_chambers(A, B):
    """Per chamber: the later change wins (t on the chamber, else the file stamp)."""
    if not A.get("data"):
        return B
    if not B.get("data"):
        return A
    out = {"v": 2, "stamp": max(stamp(A), stamp(B)) or None, "data": {}}
    for s in (A, B):
        for cid, d in (s.get("data") or {}).items():
            t = (d or {}).get("t") or stamp(s)
            cur = out["data"].get(cid)
            if cur is None or t >= cur[1]:
                out["data"][cid] = (d, t)
    out["data"] = {k: v[0] for k, v in out["data"].items()}
    return out


def progress_blocks():
    sets = load_progress()
    pl, ck = {}, {}
    for name, p, c in sorted(sets, key=lambda x: max(stamp(x[1]), stamp(x[2]))):
        if p:
            pl = merge_pipeline(pl, p)
        if c:
            if c.get("v") not in (None, 2):
                fail("progress/" + name + ": chamber checklist format v" + str(c.get("v")) + " - save it again from Rev 15 or later.")
            ck = merge_chambers(ck, c)
    if not pl.get("entries") and not pl.get("del"):
        pj = '{"stamp":null,"entries":[]}' if not pl.get("stamp") else page_json(pl)
    else:
        pj = page_json(pl)
    cj = page_json(ck) if ck.get("data") else '{"v":2,"stamp":null,"data":{}}'
    n_typed = sum(1 for e in pl.get("entries", []) if e.get("src") != "sheet")
    n_sheet = sum(1 for e in pl.get("entries", []) if e.get("src") == "sheet")
    print("progress files: %d  ->  %d pipeline entries (%d typed, %d from the sheet), %d chambers with checklist data"
          % (len(sets), n_typed + n_sheet, n_typed, n_sheet, len(ck.get("data") or {})))
    return pj, cj


def config_block(name):
    p = os.path.join(CONF, name)
    if not os.path.isfile(p):
        return '{"v":1}'
    try:
        return page_json(json.loads(read(p)))
    except ValueError as e:
        fail("config/" + name + " is not valid JSON (" + str(e) + ").")


# ---------------------------------------------------------------- page
def build():
    tpl = read(os.path.join(SRC, "index.html")).replace("\r\n", "\n")
    tpl = tpl[:-1] if tpl.endswith("\n") else tpl
    pj, cj = progress_blocks()
    # build stamp (open pages compare it with version.json to offer a reload) and the repository the
    # controller publishes to (set by GitHub Actions; the page falls back to its own github.io address)
    info = {"repo": os.environ.get("GITHUB_REPOSITORY", ""),
            "build": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ") + "-" + os.environ.get("GITHUB_SHA", "local")[:7]}

    def rep(m):
        kind, arg = m.group(1), m.group(2).strip()
        if kind == "include":
            return include(arg)
        if kind == "progress":
            return {"pipeline": pj, "chambers": cj}[arg]
        if kind == "config":
            return config_block(arg)
        if kind == "build" and arg == "info":
            return page_json(info)
        fail("unknown marker " + m.group(0))

    page = re.sub(r"\{\{(include|progress|config|build):([^}]+)\}\}", rep, tpl) + "\n"
    m = re.search(r"DRAFT Rev (\d+) &middot; (\d\d)-(\w{3})-(\d\d)", page)
    if not m:
        fail("revision stamp 'DRAFT Rev NN &middot; DD-Mmm-YY' not found in src/index.html.")
    mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].index(m.group(3)) + 1
    name = "M524-SEWA-Line7-3D-Model-Rev%s-%s-%02d-%s.html" % (m.group(1), m.group(2), mon, m.group(4))
    os.makedirs(DIST, exist_ok=True)
    for f in ("index.html", name):
        with open(os.path.join(DIST, f), "w", encoding="utf-8", newline="\n") as fh:
            fh.write(page)
    with open(os.path.join(DIST, "version.json"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(page_json({"build": info["build"]}) + "\n")
    print("built dist/index.html and dist/%s (%s bytes)" % (name, format(len(page.encode("utf-8")), ",")))


if __name__ == "__main__":
    build()
