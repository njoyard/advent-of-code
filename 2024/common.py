import time
import re
import matplotlib.pyplot as plt
import colorsys
import math
from collections import defaultdict

WHITE = [255, 255, 255]
RED = [255, 0, 0]
GREEN = [0, 255, 0]
BLUE = [0, 0, 255]
YELLOW= [255, 255, 0]
CYAN = [0, 255, 255]
MAGENTA = [255, 0, 255]
BLACK = [0, 0, 0]
GRAY = [127, 127, 127]
DGRAY = [63, 63, 63]
LGRAY = [191, 191, 191]


###############################################################
# Math helpers
#

one_to_n = lambda n: n * (n + 1) // 2
n_to_m = lambda n, m: one_to_n(m) - one_to_n(n - 1)
  

###############################################################
# Matrix
#

class AsciiMatrix:
  def __init__(self, rows):
    self.initial = rows
    self.update(rows)

    self.plot = None

  def update(self, rows):
    self.rows = list(map(lambda r: list(r), rows))
    self.height = len(rows)
    self.width = len(rows[0])

  def reset(self):
    self.update(self.initial)

  def valid(self, x, y):
    return x >= 0 and y >= 0 and x < self.width and y < self.height

  def at(self, x, y):
    return self.rows[y][x]
  
  def write(self, x, y, v):
    if self.valid(x, y):
      self.rows[y][x] = v

  def wrap(self, x, y):
    while x < 0:
      x = x + self.width
    while x >= self.width:
      x = x - self.width
    while y < 0:
      y = y + self.height
    while y >= self.height:
      y = y - self.height
    return [x, y]

  def ray(self, x, y, dx, dy, maxlen=0):
    result = ''
    count = 0
    while self.valid(x, y) and (maxlen == 0 or count < maxlen):
      result += self.at(x, y)
      x = x + dx
      y = y + dy
      count = count + 1
    return result

  def find(self, v):
    for x in range(0, self.width):
      for y in range(0, self.height):
        if self.at(x, y) == v:
          return (x, y)

  def findall(self, v):
    pos = []
    for x in range(0, self.width):
      for y in range(0, self.height):
        if self.at(x, y) == v:
          pos.append((x, y))
    return pos

  def distinct(self):
    return set([c for r in self.rows for c in r])
  
  def count(self, v):
    count = 0
    for x in range(0, self.width):
      for y in range(0, self.height):
        if self.at(x, y) == v:
          count = count + 1
    return count

  def genmap(self):
    values = self.distinct().difference(['.'])
    return {
      '.': BLACK,
      **{v: colorsys.hsv_to_rgb(i / len(values), 1, 1) for i, v in enumerate(values)}
    }

  def _map(self, colormap):
    if colormap is None:
      return self.rows
    return [[colormap.get(c) or MAGENTA for c in r] for r in self.rows]

  def display(self, colormap=None, pause=False):
    if self.plot is None:
      fig, ax = plt.subplots()
      im = ax.imshow(self._map(colormap), animated=True)
      bg = fig.canvas.copy_from_bbox(fig.bbox)
      plt.show(block = False)
      self.plot = [fig, ax, im, bg]
    else:
      fig, ax, im, bg = self.plot
      im.set(data=self._map(colormap))

    fig.canvas.restore_region(bg)
    ax.draw_artist(im)
    fig.canvas.blit(fig.bbox)
    fig.canvas.flush_events()

    if pause:
      plt.pause(0.1)


###############################################################
# Pathfinding
#

# A-star pathfinding
#   start: point
#   is_goal(p) => bool
#   neighbour(p) => [...points]
#   distance(a, b) => number
#   heuristic(p) => number
# 
# Returns equivalent paths ([[...point], ...]) and cost
#
# Notes:
# - use heuristic = lambda p: 0 for dijkstra
# - heuristic should never over-estimate the distance to goal!
# - distance(a, b) will only ever be called with b one of neigbours(a)
def astar(start, is_goal, neighbours, distance, heuristic=lambda p: 0, no_paths=False):
  preds = {}
  open_list = set([start])
  costs = defaultdict(lambda: math.inf)
  costs[start] = 0
  guess = defaultdict(lambda: math.inf)
  guess[start] = heuristic(start)

  def build_paths(point):
    open_paths = [[point]]
    paths = []

    st = time.time()
    while len(open_paths):
      path, *open_paths = open_paths
      point = path[0]
      if point in preds:
        for pred in preds[point]:
          open_paths.append([pred, *path])
      else:
        paths.append(path)
      nt = time.time()
      if nt - st > 1:
        print('astar paths', len(paths), 'open', len(open_paths))
        st = nt

    return paths

  def pick_lowest_guess(points):
    min_guess = math.inf
    min_point = None

    for point in points:
      if guess[point] < min_guess:
        min_point = point
        min_guess = guess[point]

    return min_point

  st = time.time()

  while len(open_list):
    cur = pick_lowest_guess(open_list)
    if is_goal(cur):
      if no_paths:
        return costs[cur]
      return build_paths(cur), costs[cur]

    open_list.remove(cur)
    for neighbour in neighbours(cur):
      tcost = costs[cur] + distance(cur, neighbour)
      if tcost == costs[neighbour]:
        preds[neighbour].append(cur)
      if tcost < costs[neighbour]:
        preds[neighbour] = [cur]
        costs[neighbour] = tcost
        guess[neighbour] = tcost + heuristic(neighbour)
        open_list.add(neighbour)

    nt = time.time()
    if nt - st > 1:
      print('astar count', len(costs))
      st = nt

  return None


###############################################################
# INPUT
#

def read_input(day, test):
  with open('data/d%02d.%s' % (day, 'test' if test else 'in')) as f:
    return f.read()


def read_lines(day, test):
  return read_input(day, test).strip().splitlines()


def read_numbers(day, test):
  return list(map(lambda l: list(map(int, re.split(r'\D+', l))), read_lines(day, test)))


def read_matrix(day, test):
  return AsciiMatrix(read_lines(day, test))


readers = {
  'numbers': lambda d,t: read_numbers(d, t),
  'numbersline': lambda d,t: read_numbers(d, t)[0],
  'lines': lambda d,t: read_lines(d, t),
  'singles': lambda d,t: list(map(int, read_lines(d, t))),
  'string': lambda d,t: read_input(d, t),
  'matrix': lambda d,t: read_matrix(d, t),
  'imatrix': lambda d,t: AsciiMatrix([[int(c) for c in l] for l in read_lines(d, t)])
}


def run_day(day, part1, part2=None, reader='numbers', mapto=None):
  if isinstance(reader, str):
    reader_ = lambda d,t: readers[reader](d, t)
  else:
    reader_ = lambda d,t: reader(read_input(d, t))

  if mapto:
    reader__ = lambda d,t: mapto(reader_(d, t))
  else:
    reader__ = reader_

  test_data = reader__(day, True)
  input_data = reader__(day, False)

  start = time.time()
  result = part1(test_data)
  print('test 1: ', result, '(%dms)' % (1000 * (time.time() - start)))

  plt.show(block=True)

  start = time.time()
  result = part1(input_data)
  print('part 1: ', result, '(%dms)' % (1000 * (time.time() - start)))

  plt.show(block=True)

  if part2:
    test_data = reader__(day, True)
    input_data = reader__(day, False)
    
    start = time.time()
    result = part2(test_data)
    print('test 2: ', result, '(%dms)' % (1000 * (time.time() - start)))

    plt.show(block=True)
    
    start = time.time()
    result = part2(input_data)
    print('part 2: ', result, '(%dms)' % (1000 * (time.time() - start)))
      
    plt.show(block=True)

