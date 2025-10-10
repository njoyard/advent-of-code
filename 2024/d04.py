from common import run_day

def part1(matrix):
  count = 0
  for x in range(0, matrix.width):
    for y in range(0, matrix.height):
      for dx in [-1, 0, 1]:
        for dy in [-1, 0, 1]:
          if dx != 0 or dy != 0:
            if matrix.ray(x, y, dx, dy, 4) == 'XMAS':
              count = count + 1
  return count

def part2(matrix):
  count = 0
  for x in range(1, matrix.width - 1):
    for y in range(1, matrix.height - 1):
      if matrix.at(x, y) == 'A':
        ray1 = matrix.ray(x-1, y-1, 1, 1, 3)
        if ray1 != 'MAS' and ray1 != 'SAM':
          continue
        ray2 = matrix.ray(x-1, y+1, 1, -1, 3)
        if ray2 != 'MAS' and ray2 != 'SAM':
          continue
        count = count + 1
  return count



run_day(4, part1, part2, reader='matrix')