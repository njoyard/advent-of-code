from common import run_day

def reader(s):
  current = []
  keys = []
  locks = []

  def transpose(pattern):
    return list(map(list, zip(*pattern)))

  def is_key(pattern):
    return '.' in pattern[0]

  def counts(pattern):
    return tuple(len(''.join(l).replace('.', '')) - 1 for l in transpose(pattern))

  for l in s.strip().splitlines() + ['']:
    if l == '':
      if is_key(current):
        keys.append(counts(current))
      else:
        locks.append(counts(current))
      current = []
    else:
      current.append(l)

  return keys, locks

def part1(s):
  keys, locks = s
  w = 5
  h = 5
  pairs = 0
  for lock in locks:
    for key in keys:
      m =  max([key[i] + lock[i] for i in range(w)])
      if m <= h:
        pairs = pairs + 1
  return pairs



run_day(25, part1, reader=reader)


