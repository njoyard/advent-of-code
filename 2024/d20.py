from common import run_day, astar

def taxicab(a, b):
  ax, ay = a
  bx, by = b
  return abs(ax - bx) + abs(ay - by)

def find_path(track):
  start = track.find('S')
  end = track.find('E')

  def neighbours(p):
    x, y = p
    neighs = []
    for dx, dy in ((0, 1), (0, -1), (1, 0), (-1, 0)):
      nx, ny = x + dx, y + dy
      if track.valid(nx, ny) and track.at(nx, ny) in ('.', 'E'):
        neighs.append((nx, ny))
    return neighs


  path, length = astar(
    (start[0], start[1]),
    lambda p: p == (end[0], end[1]),
    neighbours,
    lambda a, b: 1,
    lambda p: abs(p[0] - end[0]) + abs(p[1] - end[1])
  )

  return path[0]

def find_cheats(track, min_saved):
  path = find_path(track)
  
  # find pairs of points in path that are at least min_saved + 2 apart
  # and have a taxicab distance of 2

  count = 0
  enum = list(enumerate(path))

  for si, s in enum:
    for ei, e in enum[si + min_saved + 2:]:
      tc = taxicab(s, e)
      if tc == 2:
        count = count + 1

  return count

def find_long_cheats(track, min_saved):
  path = find_path(track)
  count = 0
  enum = list(enumerate(path))

  for si, s in enum:
    for ei, e in enum[si + min_saved + 2:]:
      pd = ei - si
      tc = taxicab(s, e)
      saved = pd - tc

      if tc >= 2 and tc <= 20 and saved >= min_saved:
        count = count + 1

  return count


def part1(track):
  if track.width == 15: # test
    return find_cheats(track, 20) # expect 5
  else:
    return find_cheats(track, 100)


def part2(track):
  if track.width == 15: # test
    return find_long_cheats(track, 70) # expect 41
  else:
    return find_long_cheats(track, 100)

run_day(20, part1, part2, reader='matrix')
