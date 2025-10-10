from common import run_day

def reader(s):
  rules = []
  updates = []
  emptyline = 0
  for l in s.strip().splitlines():
    if l == '':
      emptyline = 1
      continue
    
    if emptyline == 0:
      rules.append(list(map(int, l.split('|'))))
    else:
      updates.append(list(map(int, l.split(','))))

  return [rules, updates]

def is_correct(update, rules):
  printed = set()
  forbidden = set()

  for page in update:
    if page in forbidden:
      return False
    forbidden.update([r[0] for r in rules if r[1] == page])
    printed.add(page)

  return True

def part1(i):
  rules, updates = i

  total = 0
  for update in updates:
    if is_correct(update, rules):
      total = total + update[len(update) // 2]

  return total

def reorder(update, rules):
  matching_rules = [r for r in rules if r[0] in update and r[1] in update]
  remaining = set(update)
  ordered = []

  def predecessors(number):
    return set([r[0] for r in matching_rules if r[1] == number])

  def can_print(number):
    pred = predecessors(number)
    return len(pred.intersection(ordered)) == len(pred)

  while len(remaining):
    candidates = [n for n in remaining if can_print(n)]
    if len(candidates) == 1:
      ordered.append(candidates[0])
      remaining.remove(candidates[0])
    else:
      raise Exception('number of candidates is not 1')

  return ordered

def part2(i):
  rules, updates = i

  total = 0
  for update in updates:
    if not is_correct(update, rules):
      correct = reorder(update, rules)
      total = total + correct[len(correct) // 2]
  return total

run_day(5, part1, part2, reader=reader)
