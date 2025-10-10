from common import run_day

def count_antinodes(matrix):
  antinodes = set()
  for f in matrix.distinct():
    if f == '.':
      continue
    antennas = matrix.findall(f)
    for i in range(len(antennas)):
      ax, ay = antennas[i]
      for j in range(i + 1, len(antennas)):
        bx, by = antennas[j]
        dx, dy = bx - ax, by - ay

        # forward (a -> b -> #)
        nx, ny = bx + dx, by + dy
        if matrix.valid(nx, ny):
          antinodes.add((nx, ny))

        # reverse (b -> a -> #)
        nx, ny = ax - dx, ay - dy
        if matrix.valid(nx, ny):
          antinodes.add((nx, ny))

  return len(antinodes)

def count_all_antinodes(matrix):
  antinodes = set()
  for f in matrix.distinct():
    if f == '.':
      continue
    antennas = matrix.findall(f)
    for i in range(len(antennas)):
      ax, ay = antennas[i]
      for j in range(i + 1, len(antennas)):
        bx, by = antennas[j]
        dx, dy = bx - ax, by - ay

        # a -> b -> # -> # ... (include b)
        nx, ny = bx, by
        while matrix.valid(nx, ny):
          antinodes.add((nx, ny))
          nx, ny = nx + dx, ny + dy

        # b -> a -> # -> # ... (include a)
        nx, ny = ax, ay
        while matrix.valid(nx, ny):
          antinodes.add((nx, ny))
          nx, ny = nx - dx, ny - dy

  return len(antinodes)

def part1(matrix):
  return count_antinodes(matrix)

def part2(matrix):
  return count_all_antinodes(matrix)

run_day(8, part1, part2, reader='matrix')
