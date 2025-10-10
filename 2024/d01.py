from common import run_day
from collections import defaultdict

def part1(lines):
  first, second = map(lambda l: map(int, l), zip(*lines))
  total = 0
  for (a, b) in zip(sorted(first), sorted(second)):
    total = total + abs(b - a)
  return total


def part2(lines):
  first, second = map(lambda l: list(map(int, l)), zip(*lines))
  numbers = frozenset(first)
  counts = defaultdict(lambda: 0)

  for number in second:
    if number in numbers:
      counts[number] = counts[number] + 1

  total = 0
  for number in first:
    total = total + number * counts[number]
    
  return total


run_day(1, part1, part2)
