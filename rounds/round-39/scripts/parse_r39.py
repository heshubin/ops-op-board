# -*- coding: utf-8 -*-
import json
import sys

pref = 'The MCP server responded with: '
raw = open(sys.argv[1], encoding='utf-8').read()
raw = json.loads(raw[len(pref):])[0]['text']
i = raw.find('{"active"')
obj, _ = json.JSONDecoder().raw_decode(raw[i:])
print('geo', obj['geo'])
for s in obj['shots']:
    print(s['T'], 'op', s['op'], 'tf', s['tf'], 'blur', s['filter'], 'rect', s['rect'],
          'wisps', [w['op'] for w in s['wisps']])
