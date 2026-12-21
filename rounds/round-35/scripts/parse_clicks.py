# -*- coding: utf-8 -*-
"""summarize verify_r35_clicks result JSON from MCP persisted output."""
import json
import sys

raw = open(sys.argv[1], encoding="utf-8").read()
pref = "The MCP server responded with: "
if raw.startswith(pref):
    raw = json.loads(raw[len(pref):])[0]["text"].split("### Result\n", 1)[1]
obj, _ = json.JSONDecoder().raw_decode(raw[raw.find('{"groups":'):])
print("groups:", [(g["key"], g["frames"], g["duration"], g["w"], g["h"]) for g in obj["groups"]])
keys = []
for c in obj["clicks"]:
    keys.append(c["key"])
    print("click", c["last"], c["key"], "cls=", c["cls"], "strip=", c["strip"], "fig=", c["fig"], "shadow=", c["shadow"], c["op"], "raf=", c["raf"], "rest=", c["rest"])
print("order:", keys, "consecutive dup:", any(keys[i] == keys[i + 1] for i in range(len(keys) - 1)))
print("interrupt:", obj["interrupt"])
print("settled:", obj["settled"])
print("wave:", obj["wave"])
print("idleEnd:", obj["idleEnd"])
