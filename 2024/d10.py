from common import run_day

def sum_of_trailhead_scores(hmap):
  trails = [[s] for s in hmap.findall(0)]
  complete = set()

  while len(trails):    
    trail, *trails = trails
    if len(trail) == 10:
      ex, ey = trail[0]
      sx, sy = trail[-1]
      complete.add(f'{sx},{sy}>{ex},{ey}')
      continue

    tx, ty = trail[0]
    for dx, dy in [[-1, 0], [1, 0], [0, -1], [0, 1]]:
      if hmap.valid(tx + dx, ty + dy) and hmap.at(tx + dx, ty + dy) == len(trail):
        trails.append([[tx + dx, ty + dy], *trail])
  
  return len(complete)

def sum_of_trailhead_ratings(hmap):
  trails = [[s] for s in hmap.findall(0)]
  score = 0

  while len(trails):    
    trail, *trails = trails
    if len(trail) == 10:
      score = score + 1
      continue

    tx, ty = trail[0]
    for dx, dy in [[-1, 0], [1, 0], [0, -1], [0, 1]]:
      if hmap.valid(tx + dx, ty + dy) and hmap.at(tx + dx, ty + dy) == len(trail):
        trails.append([[tx + dx, ty + dy], *trail])
  
  return score

def part1(hmap):
  return sum_of_trailhead_scores(hmap)

def part2(hmap):
  return sum_of_trailhead_ratings(hmap)

run_day(10, part1, part2, reader='imatrix')
