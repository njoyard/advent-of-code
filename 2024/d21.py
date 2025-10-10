from common import run_day
from functools import cache

# Numeric keypads

door_kp = {
  '7': (0, 0), '8': (1, 0), '9': (2, 0),
  '4': (0, 1), '5': (1, 1), '6': (2, 1),
  '1': (0, 2), '2': (1, 2), '3': (2, 2),
  ' ': (0, 3), '0': (1, 3), 'A': (2, 3)
}

robot_kp = {
  ' ': (0, 0), '^': (1, 0), 'A': (2, 0),
  '<': (0, 1), 'v': (1, 1), '>': (2, 1)
}

@cache
def move_sequence(move):
  # Determine keypad (we don't care that we use the door keypad
  # for computing AA on robot keypads)
  keypad = door_kp
  if '^' in move or 'v' in move or '<' in move or '>' in move:
    keypad = robot_kp
  
  start, end = move
  sx, sy = keypad[start]
  ex, ey = keypad[end]
  gx, gy = keypad[' ']
  dx, dy = ex - sx, ey - sy

  # Group identical movements as this is always less costly:
  # all robots up just need to press A again without moving
  v = ('v' if dy > 0 else '^') * abs(dy)
  h = ('>' if dx > 0 else '<') * abs(dx)

  if dx == 0:
    # Vertical or no move
    return [f'{v}A']
  elif dy == 0:
    # Horizontal
    return [f'{h}A']
  else:
    if sx == gx and ey == gy:
      # Start on gap column, end on gap row: horizontal first to avoid gap
      return [f'{h}{v}A']
    elif sy == gy and ex == gx:
      # Start on gap row, end on gap column: vertical first to avoid gap
      return [f'{v}{h}A']
    else:
      # Try both
      return  [f'{v}{h}A', f'{h}{v}A']

@cache
def min_presses(seq, level):
  if level == 0:
    return len(seq)
  else:
    lowest = 0
    prev = 'A'
    for key in seq:
      lowest += min([min_presses(s, level - 1) for s in move_sequence(f'{prev}{key}')])
      prev = key
    return lowest

def complexity(code, robots):
  return min_presses(code, robots + 1) * int(code[:-1])

def part1(codes):
  return sum([complexity(c, 2) for c in codes])

def part2(codes):
  return sum([complexity(c, 25) for c in codes])

run_day(21, part1, part2, reader='lines')
