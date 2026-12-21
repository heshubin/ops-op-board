import json, sys, io

path = sys.argv[1]
raw = io.open(path, encoding='utf-8').read()
start = raw.index('[')
data = json.loads(raw[start:])
text = data[0]['text']
body = text.split('### Result\n', 1)[1].split('\n### Ran', 1)[0]
res = json.loads(body)
print('GEO', res.get('geo'))
for m in res.get('metrics', []):
    print('T={T} op={op} hi={hiOp} sub={subOp} blur={fil} rect={rect} hit={hit} landed={landed} wisp={wispOp} | {tr}'.format(**m))
for w, info in res.get('narrow', {}).items():
    print('NARROW', w, info)
