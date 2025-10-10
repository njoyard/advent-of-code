from common import run_day, AsciiMatrix, BLACK, WHITE, BLUE, RED, GREEN, CYAN

class Warehouse(AsciiMatrix):
  DIRS = {
    '^': (0, -1),
    'v': (0, 1),
    '<': (-1, 0),
    '>': (1, 0)
  }

  def __init__(self, rows):
    AsciiMatrix.__init__(self, rows)
    self.wide = False

  def widen(self):
    self.wide = True

    wrows = []
    for row in self.rows:
      wrow = ''
      for c in row:
        if c == '@':
          wrow = wrow + '@.'
        elif c == 'O':
          wrow = wrow + '[]'
        else:
          wrow = wrow + (c * 2)
      wrows.append(wrow)

    self.update(wrows)
  
  def move(self, x, y, dx, dy):
    if self.wide and dy != 0:
      return self.move_wide([(x, y)], dx, dy)

    tx, ty = x + dx, y + dy
    target = self.at(tx, ty)

    if target == '#':
      return False

    if target != '.':
      allowed = self.move(tx, ty, dx, dy)

      if not allowed:
        return False

    self.write(tx, ty, self.at(x, y))
    self.write(x, y, '.')
    return True

  def move_wide(self, points, dx, dy):
    push_points = set()
    for tx, ty in [(x + dx, y + dy) for x, y in points]:
      target = self.at(tx, ty)
      if target == '#':
        return False
      if target == '[':
        push_points.update([(tx, ty), (tx + 1, ty)])
      if target == ']':
        push_points.update([(tx - 1, ty), (tx, ty)])

    allowed = self.move_wide(push_points, dx, dy) if len(push_points) else True
    if not allowed:
      return False

    for px, py in points:
      self.write(px + dx, py + dy, self.at(px, py))
      self.write(px, py, '.')

    return True

  def move_robot(self, dir):
    dx, dy = self.DIRS[dir]
    rx, ry = self.robot

    if self.move(rx, ry, dx, dy):
      self.robot = rx + dx, ry + dy

  def execute(self, moves, display=False):
    cmap = {'#': WHITE, '.': BLACK, '@': RED, 'O': BLUE, '[': GREEN, ']': CYAN}

    self.robot = self.find('@')
    for move in moves:
      self.move_robot(move)
      if display:
        self.display(cmap)

    return self.gps_sum()

  def gps_sum(self):
    return sum([100*y + x for x, y in self.findall('[' if self.wide else 'O')])


def reader(s):
  rows = []
  moves = None

  for line in s.strip().splitlines():
    if line == '':
      moves = ''
      continue

    if moves is None:
      rows.append(line)
    else:
      moves = moves + line

  return [Warehouse(rows), moves]

def part1(data):
  warehouse, moves = data
  return warehouse.execute(moves)

def part2(data):
  warehouse, moves = data
  warehouse.widen()
  return warehouse.execute(moves)

run_day(15, part1, part2, reader=reader)
