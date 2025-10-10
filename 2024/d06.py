from common import *
import time

class Lab(AsciiMatrix):
  def __init__(self, rows):
    AsciiMatrix.__init__(self, rows)

    self.guard = self.find('^')
    self.dir = [0, -1]

  def rotated(self, dx, dy):
    return [-dy, dx]

  def step(self):
    gx, gy = self.guard
    dx, dy = self.dir
    nx, ny = [gx + dx, gy + dy]
    
    if self.valid(nx, ny):
      if self.at(nx, ny) == '#':
        # Turn
        self.dir = self.rotated(dx, dy)
      else:
        # Move
        self.guard = [nx, ny]
      return True
    else:
      # Exit
      return False

  def count_positions(self):
    gx, gy = self.guard
    positions = set([f'{gx},{gy}'])

    while self.step():
      gx, gy = self.guard
      positions.add(f'{gx},{gy}')
    
    return len(positions)

  def find_obstacles(self):
    obstacles = set()
    count = 0
    sx, sy = self.guard
    dx, dy = self.dir

    # Register all positions of the guard on the normal route
    positions = set()
    while self.step():
      gx, gy = self.guard
      positions.add((gx, gy))

    # Remove the start in case guard passed there again
    if (sx, sy) in positions:
      positions.remove((sx, sy))

    # Try an obstacle in each position and check if the guard loops
    loops = 0
    for pos in positions:
      ox, oy = pos

      simul = AsciiMatrix(self.rows)
      simul.write(ox, oy, '#')
      hits = set()
      
      gx, gy = sx, sy
      rx, ry = dx, dy
      while True:
        nx, ny = [gx + rx, gy + ry]
        if simul.valid(nx, ny):
          if simul.at(nx, ny) == '#':
            hit = f'{nx},{ny},{rx},{ry}'
            if hit in hits:
              # Hit the same obstacle twice from the same direction: loop
              loops = loops + 1
              break
            hits.add(hit)
            rx, ry = self.rotated(rx, ry)
          else:
            gx, gy = nx, ny
        else:
          # Exit
          break
    
    return loops

def reader(s):
  return Lab(s.strip().splitlines())

def part1(i):
  return i.count_positions()

def part2(i):
  return i.find_obstacles()

run_day(6, part1, part2, reader=reader)
