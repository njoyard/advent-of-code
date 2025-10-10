from common import run_day

def can_match(target, current, *remaining):
  if len(remaining):
    val, *rest = remaining
    return can_match(target, current * val, *rest) or can_match(target, current + val, *rest)
  else:
    return target == current

def can_match_2(target, current, *remaining):
  if len(remaining):
    val, *rest = remaining
    return (
      can_match_2(target, current * val, *rest)
      or can_match_2(target, current + val, *rest)
      or can_match_2(target, int(f'{current}{val}'), *rest)
    )
  else:
    return target == current

def part1(lines):
  total = 0
  for line in lines:
    if can_match(*line):
      total = total + line[0]
  return total

def part2(lines):
  total = 0
  for line in lines:
    if can_match_2(*line):
      total = total + line[0]
  return total


run_day(7, part1, part2, reader='numbers')