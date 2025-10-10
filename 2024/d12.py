from common import run_day, AsciiMatrix


class Field(AsciiMatrix):
  def __init__(self, rows, display=False):
    AsciiMatrix.__init__(self, rows)
    self._display = display
    self._colormap = self.genmap()

  def count_sides(self, edges):
    sides = 0

    # For each of the 4 directions (3rd is index of coord for that direction)
    for dx, dy, along in [[1, 0, 0], [-1, 0, 0], [0, 1, 1], [0, -1, 1]]:
      # Consider only the edges in that direction
      dir_edges = [(e[0] + e[2], e[1] + e[3]) for e in edges if e[2] == dx and e[3] == dy]
      
      # Extract all edge coords along the direction (X for left/right edges, Y for top/bottom)
      values_across = set([e[along] for e in dir_edges])

      # Group the other coords by the first coord value
      values_along = [[e[1 - along] for e in dir_edges if e[along] == a] for a in values_across]
   
      # Count the number of consecutive sets in each group
      for group in values_along:
        count = 1
        prev = None
        for value in sorted(group):
          if prev is not None:
            if value > prev + 1:
              count = count + 1
          prev = value
        sides = sides + count

    return sides

  def fence_cost(self, x, y, discount):
    crop = self.at(x, y)
    points = [(x, y)]
    region = set(points)
    edge = set()

    while len(points):
      point, *points = points
      px, py = point
      for dx, dy in [[1, 0], [-1, 0], [0, 1], [0, -1]]:
        nx, ny = px + dx, py + dy
        if not((nx, ny) in region or (nx, ny) in edge):
          if not self.valid(nx, ny) or self.at(nx, ny) != crop:
            edge.add((px, py, dx, dy))
          else:
            region.add((nx, ny))
            points.append((nx, ny))

    for x, y in region:
      self.write(x, y, '.')

    if discount:
      return len(region) * self.count_sides(edge)

    return len(region) * len(edge)

  def fencing_cost(self, discount=False):
    if self._display:
      self.display(self._colormap, True)

    total = 0
    while True:
      crops = self.distinct().difference(['.'])

      if len(crops) == 0:
        return total

      crop, *_ = crops
      x, y = self.find(crop)

      total = total + self.fence_cost(x, y, discount)
      if self._display:
        self.display(self._colormap, True)
    return total

def part1(i):
  return i.fencing_cost()

def part2(i):
  return i.fencing_cost(True)

run_day(12, part1, part2, reader='lines', mapto=lambda d: Field(d, False))

