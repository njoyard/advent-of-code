from common import run_day
import time

def reader(s):
  towels = None
  patterns = None

  for line in s.strip().splitlines():
    if patterns is not None:
      patterns.append(line)
    elif line == '':
      patterns = []
    else:
      towels = line.split(', ')
  
  return [towels, patterns]

def is_pattern_possible(towels, pattern):
  if len(pattern) == 0:
    return True

  for towel in towels:
    if pattern.startswith(towel):
      if is_pattern_possible(towels, pattern[len(towel):]):
        return True
  
  return False

def count_pattern_solutions(towels, pattern, mem):
  if pattern not in mem:
    if len(pattern) == 0:
      mem[pattern] = 1
    else:
      count = 0
      for towel in towels:
        if pattern.startswith(towel):
          count = count + count_pattern_solutions(towels, pattern[len(towel):], mem)

      mem[pattern] = count
  return mem[pattern]

def part1(data):
  towels, patterns = data
  return sum([1 for p in patterns if is_pattern_possible(towels, p)])

def part2(data):
  towels, patterns = data
  mem = {'': 1}
  return sum([count_pattern_solutions(towels, p, mem) for p in patterns])
  
  
run_day(19, part1, part2, reader=reader)
