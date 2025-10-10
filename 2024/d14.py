from common import run_day
import matplotlib.pyplot as plt
import re


class Robot:
  def __init__(self, line):
    m = re.search(r'p=(-?\d+),(-?\d+) v=(-?\d+),(-?\d+)', line)
    self.px, self.py, self.vx, self.vy = map(int, m.groups())

  def after(self, seconds, width, height):
    return (
      (self.px + self.vx * seconds) % width,
      (self.py + self.vy * seconds) % height
    )

def reader(s):
  return list(map(Robot, s.strip().splitlines()))

def simulate(bots, time, width, height):
  return list(map(lambda r: r.after(time, width, height), bots))

def safety(positions, width, height):
  midx = width // 2
  midy = height // 2

  q00 = q01 = q10 = q11 = 0
  for px, py in positions:
    if px < midx:
      if py < midy:
        q00 = q00 + 1
      elif py > midy:
        q01 = q01 + 1
    elif px > midx:
      if py < midy:
        q10 = q10 + 1
      elif py > midy:
        q11 = q11 + 1

  return q00 * q01 * q10 * q11


def part1(bots):
  width = 101
  height = 103

  if len(bots) == 12:
    width = 11
    height = 7
  return safety(simulate(bots, 100, width, height), width, height)

def part2(bots):
  if len(bots) == 12:
    return

  width = 101
  height = 103

  fig, ax = plt.subplots()
  ax.set(xlim=(0, width-1), ylim=(0, height-1))
  plt.show(block=False)

  s = [10] * len(bots)
  c = [[0, 1, 0]] * len(bots)

  time = 0
  while True:
    pos = list(map(lambda r: r.after(time, width, height), bots))

    topleft = list(filter(lambda p: p[0] < 25 and p[1] < 25, pos))
    if time > 5000 and len(topleft) < 10:
      print(time)
      x = [p[0] for p in pos]
      y = [p[1] for p in pos]
      ax.clear()
      ax.scatter(x, y, s=s, c=c)
      plt.pause(1)  

    time = time + 1



run_day(14, part1, part2, reader=reader)
