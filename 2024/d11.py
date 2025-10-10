from common import run_day

def blink(stone):
  if stone == 0:
    return [1]
  if len(f'{stone}') % 2 == 0:
    num = f'{stone}'
    return [int(num[:len(num) // 2]), int(num[len(num) // 2:])]
  return [stone * 2024]

def count_stones_naive(stones, blinks):
  for i in range(blinks):
    stones = [o for s in stones for o in blink(s)]
  return len(stones)

def count_single_dyn(stone, blinks, mem):
  if blinks == 0:
    return 1

  key = (stone, blinks)
  if key not in mem:
    mem[key] = sum(map(lambda s: count_single_dyn(s, blinks - 1, mem), blink(stone)))

  return mem[key]

def count_stones_dyn(stones, blinks):
  mem = {}
  return sum(map(lambda s: count_single_dyn(s, blinks, mem), stones))

def part1(stones):
  return count_stones_naive(stones, 25)

def part2(stones):
  return count_stones_dyn(stones, 75)

run_day(11, part1, part2, reader='numbersline')
