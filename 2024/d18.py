from common import run_day, astar
import bisect

def path_length(corruptions, size):
  tuples = [(p[0], p[1]) for p in corruptions]

  def neighbours(p):
    x, y = p
    neighs = []
    for dx, dy in ((0, 1), (0, -1), (1, 0), (-1, 0)):
      nx, ny = x + dx, y + dy
      if nx >= 0 and ny >= 0 and nx < size and ny < size and (nx, ny) not in tuples:
        neighs.append((nx, ny))
    return neighs

  return astar(
    (0, 0),
    lambda p: p == (size - 1, size - 1),
    neighbours,
    lambda a, b: 1,
    lambda p: abs(p[0] - size - 1) + abs(p[1] - size - 1),
    no_paths=True
  ) or -1

def find_block(corruptions, start, size):
  length = path_length(corruptions[:start], size)

  index = bisect.bisect_right(
    list(range(start, len(corruptions))),
    0,
    key=lambda s: length - path_length(corruptions[:s], size)
  )
  
  return return corruptions[start + index - 1]

def part1(corruptions):
  if len(corruptions) == 25:
    return path_length(corruptions[:12], 7)
  else:
    return path_length(corruptions[:1024], 71)

def part2(corruptions):
  if len(corruptions) == 25:
    return find_block(corruptions, 12, 7)
  else:
    return find_block(corruptions, 1024, 71)

run_day(18, part1, part2, reader='numbers')
