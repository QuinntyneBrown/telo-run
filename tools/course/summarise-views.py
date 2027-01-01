"""Shorten the views along the lap to one line for each 500 m.

Run:  python -I tools/course/summarise-views.py <terrain folder>
Reads views.json from make-scene-data.py and writes docs/course/views.json.
"""
import json, math, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
v = json.loads((pathlib.Path(sys.argv[1]) / "views.json").read_text())
lap = json.loads((ROOT / "frontend/projects/world/assets/course/course.json").read_text())["lapMetres"]
SKIP = ("Muzio", "Épaule", "Gendarme", "Zmuttzähne", "Crête")    # shoulders and ridges of a peak already listed
sections = []
for k in range(math.ceil(lap / 500)):
    rows = [r for r in v["rows"] if k * 500 <= r["d"] < (k + 1) * 500]
    best, lakes = {}, []
    for row in rows:
        for peak in row["peaks"]:
            name = peak["name"]; ele = v["peaks"][name]["ele"]
            if ele >= 3000 and peak["high"] >= 5 and not any(w in name for w in SKIP) and peak["high"] > best.get(name, {"high": 0})["high"]:
                best[name] = {"name": name, "metres": round(ele), "bearing": peak["bearing"], "high": peak["high"], "at": row["d"]}
        lakes += [lake for lake in row["lakes"] if lake not in lakes]
    top = sorted(best.values(), key=lambda p: (p["name"] != "Matterhorn", -p["metres"]))[:8]
    sections.append({"section": k + 1, "from": k * 500, "to": min((k + 1) * 500, lap), "mountains": top, "lakes": lakes})
head = {
    "about": "What the bare ground lets a runner see, every 50 m along the lap, from eyes 1.7 m above the path. Trees are not counted. "
             "At most eight peaks of 3,000 m or more that stand 5 degrees or higher are listed for each section, where each stands highest.",
    "madeBy": "tools/course/make-scene-data.py and tools/course/summarise-views.py",
    "sources": ["OpenStreetMap (peaks and lakes)", "swissALTI3D", "Copernicus DEM GLO-30"],
    "units": {"bearing": "degrees from grid north", "high": "degrees above level", "at": "metres along the lap"},
}
text = json.dumps(head, indent=2, ensure_ascii=False)[:-2] + ',\n  "sections": [\n'
text += ",\n".join("    " + json.dumps(s, ensure_ascii=False) for s in sections) + "\n  ]\n}\n"
(ROOT / "docs/course/views.json").write_text(text)
