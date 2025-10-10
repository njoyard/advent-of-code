from common import run_day, AsciiMatrix
import re
import math
import sys


DIRECTIONS = {
  (1, 0): 0,
  (0,1): 1,
  (-1, 0): 2,
  (0, -1): 3
}

DIR_NAMES = {
  (1, 0):  'right',
  (-1, 0): 'left',
  (0, 1):  'down',
  (0, -1): 'up'
}

def reader(s):
  sep = 0
  rows = []
  rlen = 0

  for l in s.splitlines():
    if l == '':
      sep += 1
      continue

    if sep == 0:
      rlen = max(rlen, len(l))
      rows.append(l)
    else:
      moves = re.findall(r'\d+|[LR]', l)
  
  return Cube(list(map(lambda r: r + ' ' * (rlen - len(r)), rows))), moves


def reduce(moves):
  return moves.replace('RRR', 'L').replace('LLL', 'R').replace('RL', '').replace('RL', '')

def reverse(d):
  return d.replace('L', 'r').replace('R', 'L').replace('r', 'R')

def rotate(d, dx, dy, rev=False):
  for m in (reverse(d) if rev else d):
    if m == 'R':
      dx, dy = -dy, dx
    elif m == 'L':
      dx, dy = dy, -dx
  
  return dx, dy


def nextpos(mat, px, py, dx, dy):
  nx, ny = px + dx, py + dy

  while not mat.valid(nx, ny) or mat.at(nx, ny) == ' ':
    if not mat.valid(nx, ny):
      nx, ny = mat.wrap(nx, ny)
    if mat.at(nx, ny) == ' ':
      nx, ny = nx + dx, ny + dy
  
  return nx, ny


def part1(data):
  mat, moves = data

  px, py = mat.rows[0].index('.'), 0
  dx, dy = 1, 0

  for move in moves:
    if move in 'RL':
      dx, dy = rotate(move, dx, dy)
    else:
      for _ in range(int(move)):
        nx, ny = nextpos(mat, px, py, dx, dy)
        if mat.at(nx, ny) == '#':
          # wall
          break
        else:
          # walk
          px, py = nx, ny

  return 1000 * (py + 1) + 4 * (px + 1) + DIRECTIONS[(dx, dy)]


# Return lengths of substrings made of a repeating char
def repeat_lengths(str):
  prev = None
  cur = 0
  lengths = []
  for c in str:
    if c == prev:
      cur += 1
    else:
      if cur > 0:
        lengths.append(cur)
      cur = 1
      prev = c
  return lengths


class Face(AsciiMatrix):
  count = 0

  def __init__(self, cube, cx, cy):
    side = self.side = cube.side
    AsciiMatrix.__init__(
      self,
      [r[cx * side:(cx + 1) * side] for r in cube.rows[cy * side:(cy + 1) * side]]
    )

    Face.count += 1 
    self.id = self.count
    self.origin = (cx * side, cy * side)

    # stores face connections
    # keys = direction we exit this face with
    # values = (other face, how that face should turn before we enter it)
    self.connections = {}
  
  def is_complete(self):
    return all([d in self.connections for d in DIRECTIONS.keys()])

  def adjacent(self, dx, dy, other, bidirectional=True):
    if bidirectional:
      other.adjacent(-dx, -dy, self, False)
    self.connections[(dx, dy)] = (other, '')

  def complete_connections(self):
    for d in DIRECTIONS.keys():
      if d not in self.connections:
        for side in 'LR':
          reverse = 'L' if side == 'R' else 'R'
          sd = rotate(side, *d)
          if sd in self.connections:
            other, oturn = self.connections[sd]
            od = rotate(oturn, *d, rev=True)
            if od in other.connections:
              neigh, nturn = other.connections[od]
              self.connections[d] = (neigh, reduce(f'{reverse}{oturn}{nturn}'))
              break

  def nextpos(self, x, y, dx, dy):
    nx, ny = x + dx, y + dy
    if self.valid(nx, ny):
      return nx, ny, dx, dy, self
    else:
      other, turns = self.connections[(dx, dy)]
      nx, ny = self.wrap(nx, ny)

      for m in turns:
        if m == 'R':
          nx, ny = ny, self.side - 1 - nx
          dx, dy = dy, -dx
        elif m == 'L':
          nx, ny = self.side - 1 - ny, nx
          dx, dy = -dy, dx
      
      return nx, ny, dx, dy, other


class Cube(AsciiMatrix):
  def __init__(self, rows):
    AsciiMatrix.__init__(self, rows)
    
    self.compute_side()
    self.build_faces()

  def compute_side(self):
    rows = [''.join(r).replace('#', '.') for r in self.rows]
    cols = [''.join(r).replace('#', '.') for r in list(map(list, zip(*self.rows)))]

    self.side = math.gcd(*set([l for r in rows for l in repeat_lengths(r)] + [l for c in cols for l in repeat_lengths(c)]))

  def build_faces(self):
    width = self.width // self.side
    height = self.height // self.side
    facemap = self.facemap = [[None] * width for _ in range(height)]
    faces = []

    Face.count = 0
    for cy in range(height):
      for cx in range(width):
        if self.at(cx * self.side, cy * self.side) != ' ':
          face = facemap[cy][cx] = Face(self, cx, cy)
          faces.append(face)
          if cx > 0 and facemap[cy][cx - 1] is not None:
            face.adjacent(-1, 0, facemap[cy][cx - 1])
          if cy > 0 and facemap[cy - 1][cx] is not None:
            face.adjacent(0, -1, facemap[cy - 1][cx])

    while len(faces):
      face, *faces = faces
      face.complete_connections()
      if not face.is_complete():
        faces.append(face)

    #self.dump()

  def dump(self):
    print('------')
    print('Cube with side', self.side)

    width = self.width // self.side
    height = self.height // self.side

    for cy in range(height):
      for cx in range(width):
        f = self.facemap[cy][cx]
        if f is not None:
          print(f'Face #{f.id} at {cx}, {cy}')
          for d, (o, m) in f.connections.items():
            print(f'  {DIR_NAMES[d]} face #{o.id}', f'turn {m}' if m else 'straight')
          print('')

    print('------')
    sys.exit(0)
  
  def get_start(self):
    width = self.width // self.side
    
    for cx in range(width):
      if self.facemap[0][cx] != None:
        return 0, 0, self.facemap[0][cx]

    
def part2(data):
  cub, moves = data

  px, py, face = cub.get_start()
  dx, dy = 1, 0

  for move in moves:
    if move in 'RL':
      dx, dy = rotate(move, dx, dy)
    else:
      for _ in range(int(move)):
        nx, ny, ndx, ndy, nface = face.nextpos(px, py, dx, dy)
        if nface.at(nx, ny) == '#':
          # wall
          break
        else:
          # walk
          px, py, dx, dy, face = nx, ny, ndx, ndy, nface
          
  ox, oy = face.origin
  return 1000 * (oy + py + 1) + 4 * (ox + px + 1) + DIRECTIONS[(dx, dy)]


run_day(202222, part1, part2, reader=reader)