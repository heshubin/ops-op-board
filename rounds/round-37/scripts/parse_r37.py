# -*- coding: utf-8 -*-
"""Summarize verify_r37 result JSON from MCP persisted output."""
import json
import sys

raw = open(sys.argv[1], encoding="utf-8").read()
pref = "The MCP server responded with: "
if raw.startswith(pref):
    raw = json.loads(raw[len(pref):])[0]["text"].split("### Result\n", 1)[1]
obj, _ = json.JSONDecoder().raw_decode(raw[raw.find('{"initial":'):])


def row(tag, s):
    print(tag, "| tab=%s innerW=%s clientW=%s bodyW=%s mainW=%s topW=%s sh=%s ih=%s scrollable=%s scrollY=%s ov=%s thumbH=%s thumbT=%s" % (
        s.get("tab", s.get("activeTab")), s["innerW"], s["clientW"], s["bodyW"], s["mainW"], s["topW"],
        s["sh"], s["ih"], s["scrollable"], s["scrollY"], s["ovCls"], s["thumbH"], s["thumbT"]))


row("initial", obj["initial"])
print("--- tabs default ---")
for s in obj["tabsDefault"]:
    row("tab", s)
main_ws = sorted(set(s["mainW"] for s in obj["tabsDefault"]))
client_ws = sorted(set(s["clientW"] for s in obj["tabsDefault"]))
print("default tabs mainW set:", main_ws, "clientW set:", client_ws)
for k in ["scrolled", "autoHidden", "edgeShown", "edgeHidden", "beforeDrag", "dragging", "afterDrag", "afterDragHidden"]:
    row(k, obj[k])
print("hitVisible:", obj.get("hitVisible"), "hitHidden:", obj.get("hitHidden"))
print("--- tabs large ---")
for s in obj["tabsLarge"]:
    row("tab", s)
print("large tabs mainW set:", sorted(set(s["mainW"] for s in obj["tabsLarge"])), "clientW set:", sorted(set(s["clientW"] for s in obj["tabsLarge"])))
print("large scrollable map:", [(s["tab"], s["scrollable"]) for s in obj["tabsLarge"]])
