from common import run_day
from itertools import product
from collections import deque, defaultdict

def next_secret(secret, count = 1):
  for i in range(count):
    secret = (secret ^ (secret * 64)) % 16777216
    secret = (secret ^ (secret // 32)) % 16777216
    secret = (secret ^ (secret * 2048)) % 16777216
  return secret

def prices_and_changes(secret, count = 2000):
  bananas = [secret]
  changes = [None]

  for i in range(count):
    prev = secret % 10
    secret = (secret ^ (secret * 64)) % 16777216
    secret = (secret ^ (secret // 32)) % 16777216
    secret = (secret ^ (secret * 2048)) % 16777216
    changes.append((secret % 10) - prev)
    bananas.append((secret % 10))
  
  return bananas, changes

def find_sequence(numbers):
  values = [prices_and_changes(num) for num in numbers]
  counts = [v[0] for v in values]
  changes = [v[1] for v in values]

  bananas_per_sequence = defaultdict(lambda: 0)
  
  for monkey, price_changes in enumerate(changes):
    # set of already seen change sequences for this monkey
    seen = set()

    # 4-value window over price changes (initially it has None
    # at index 0 but we will append immediately to shift it out)
    win = deque(price_changes[0:4], maxlen=4)

    for i in range(3, len(price_changes)):
      # slide window one place
      win.append(price_changes[i])

      t = tuple(win)
      if t not in seen:
        seen.add(t)

        # add how many bananas we would get for this sequence from this monkey
        bananas_per_sequence[t] = bananas_per_sequence[t] + counts[monkey][i]

  return max(bananas_per_sequence.values())

    
def part1(numbers):
  return sum([next_secret(num, 2000) for num in numbers])

def part2(numbers):
  return f'mine={find_sequence(numbers)}, reddit={part2_reddit(numbers)}'

def part2_reddit(numbers):
  sequences = {}
  for number in numbers:
    monkey, monkey_sequences = [(number % 10, None)], set()
    for i in range(2000):
      number = (number ^ (number * 64)) % 16777216
      number = (number ^ (number // 32)) % 16777216
      number = (number ^ (number * 2048)) % 16777216
      price = number % 10
      monkey.append((price, price - monkey[i][0]))
      if i >= 3:
        sequence = tuple([monkey[j][1] for j in range(i - 2, i + 2)])
        if sequence not in monkey_sequences:
          monkey_sequences.add(sequence)
          sequences[sequence] = sequences[sequence] + [price] if sequence in sequences else [price]
  return max([sum(sequence) for sequence in sequences.values()])

run_day(22, part1, part2, reader='singles')
