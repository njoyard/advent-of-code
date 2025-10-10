from common import run_day
from math import gcd
from sympy import Matrix
from diophantine import solve

import re


def reader(s):
  cur = []
  rules = [cur]
  for l in s.strip().splitlines():
    if l.startswith('Button A:'):
      m = re.search(r'X\+(\d+), Y\+(\d+)', l)
      cur.extend(list(map(int, m.groups())))
    elif l.startswith('Button B:'):
      m = re.search(r'X\+(\d+), Y\+(\d+)', l)
      cur.extend(list(map(int, m.groups())))
    elif l.startswith('Prize:'):
      m = re.search(r'X=(\d+), Y=(\d+)', l)
      cur.extend(list(map(int, m.groups())))
    else:
      cur = []
      rules.append(cur)
  return rules


def min_tokens(ax, ay, bx, by, px, py, add):
  px = px + add
  py = py + add

  if px % gcd(ax, bx) != 0 or py % gcd(ay, by) != 0:
    # At least one is non solvable
    return 0

  #  ax * a + bx * b = px (1)
  #  ay * a + by * b = py (2)
  #
  # rearrange (1) to express a:
  #  a = (px - bx * b) / ax
  #
  # substitute in (2):
  #  ay * (px - bx * b) / ax + by * b = py
  #
  # rearrange to express b:
  #  b = (ax * py - ay * px) / (ax * by - ay * bx) 

  b = (ax * py - ay * px) / (ax * by - ay * bx)
  a = (px - bx * b) / ax
  if b != int(b) or a != int(a):
    # No simultaneous integer solution
    return 0

  return int(3 * a + b)
  

def min_total_tokens(rules, add=0):
  total = 0
  for rule in rules:
    total = total + min_tokens(*rule, add)
  return total


def part1(rules):
  return min_total_tokens(rules)

def part2(rules):
  return min_total_tokens(rules, add=10000000000000)

run_day(13, part1, part2, reader=reader)
