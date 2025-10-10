from common import run_day
from collections import defaultdict

def reader(s):
  edges = set()
  nodes = defaultdict(lambda: set())

  for l in s.strip().splitlines():
    a, b = l.split('-')
    edges.add(frozenset([a, b]))
    nodes[a].add(b)
    nodes[b].add(a)

  return nodes, edges

def part1(data):
  nodes, edges = data

  loops = set()
  for t, neighs in nodes.items():
    if t[0] != 't':
      continue

    n = list(enumerate(neighs))
    for i, a in n:
      for _, b in n[i+1:]:
        if frozenset([a,b]) in edges:
          loops.add(frozenset([t, a, b]))
  
  return len(loops)


def part2(data):
  nodes, edges = data

  def bron_kerbosch(included, candidates, excluded):
    if len(candidates) == 0 and len(excluded) == 0:
      return [included]

    cliques = []
    for node in candidates:
      neighs = nodes[node]
      cliques.extend(
        bron_kerbosch({*included, node}, candidates.intersection(neighs), excluded.intersection(neighs))
      )
      candidates = candidates.difference({node})
      excluded = {*excluded, node}

    return cliques
  
  cliques = bron_kerbosch(set(), set(nodes.keys()), set())
  maxclique = sorted(cliques, key=lambda c: len(c), reverse=True)[0]

  return ','.join(sorted(maxclique))

run_day(23, part1, part2, reader=reader)
