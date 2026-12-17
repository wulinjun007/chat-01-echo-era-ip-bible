# T3：把出生/死亡/场景建成写成 ASP 事实，用 clingo 求出所有冲突，与 core.js 的 R1/R2 对照
import json, subprocess, clingo
seed = json.loads(subprocess.check_output(["node","-e","const C=require('../lib/core.js'),D=require('../data/seed.js');process.stdout.write(JSON.stringify(C.parse(C.withBugs(D))))"], cwd=__file__.rsplit('/',1)[0]))
def n(d): a=str(d).split('.'); return int(a[0])*100+(int(a[1]) if len(a)>1 and a[1] else 0)
facts=[]
for c in seed['characters'].values():
    facts.append(f'born({c["id"].lower()},{n(c["born"])}).')
    if c['died']: facts.append(f'died({c["id"].lower()},{n(c["died"])}).')
for s in seed['scenes'].values():
    facts.append(f'built({s["id"].lower()},{n(s["built"])}).')
    if s['destroyed']: facts.append(f'gone({s["id"].lower()},{n(s["destroyed"])}).')
for e in seed['events']:
    facts.append(f'at({e["id"].lower()},{e["scene"].lower()},{n(e["date"])}).')
    for c in e['chars']: facts.append(f'in({e["id"].lower()},{c.lower()}).')
rules='''
conflict(r1,E,C) :- in(E,C), at(E,_,T), born(C,B), T<B.
conflict(r1,E,C) :- in(E,C), at(E,_,T), died(C,D), T>D.
conflict(r2,E,S) :- at(E,S,T), built(S,B), T<B.
conflict(r2,E,S) :- at(E,S,T), gone(S,G), T>G.
#show conflict/3.
'''
ctl=clingo.Control(); ctl.add('base',[],'\n'.join(facts)+rules); ctl.ground([('base',[])])
found=[]
ctl.solve(on_model=lambda m: found.extend(str(s) for s in m.symbols(shown=True)))
res={'ok': sorted(found)==['conflict(r1,e901,c09)','conflict(r2,e902,s08)'], 'facts':len(facts), 'conflicts':sorted(found), 'clingo':clingo.__version__}
json.dump(res, open(__file__.rsplit('/',1)[0]+'/t3_result.json','w'), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False))
