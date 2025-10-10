from common import run_day
from collections import defaultdict

OPS = {
  'AND': lambda a, b: a & b,
  'OR': lambda a, b: a | b,
  'XOR': lambda a, b: a ^ b
}


class Gate:
  def __init__(self, gatedef, device):
    operation, self.dest = gatedef.split(' -> ')
    left, op, right = operation.split(' ')
    self.op = OPS[op]

    self.values = [None, None]
    device.on(left, lambda v: self.setValue(v, 0, device))
    device.on(right, lambda v: self.setValue(v, 1, device))

  def setValue(self, value, index, device):
    self.values[index] = value
    if None not in self.values:
      device.emit(self.dest, self.op(*self.values))

class Device:
  def __init__(self, s):
    self.callbacks = defaultdict(lambda: [])

    self.gatedefs = []
    self.gates = None
    self.wires = {}

    for line in s.strip().splitlines():
      if line == '':
        self.gates = []  
      elif self.gates is None:
        wire, value = line.split(': ')
        self.wires[wire] = int(value)
      else:
        self.gatedefs.append(line)
        self.gates.append(Gate(line, self))

  def run(self):
    for wire, value in list(self.wires.items()):
      self.emit(wire, value)

  def register(self, prefix):
    keys = sorted([k for k in self.wires.keys() if k.startswith(prefix)], reverse=True)
    return int(''.join([f'{self.wires[k]}' for k in keys]), 2)

  def result(self):
    return self.register('z')

  def on(self, wire, callback):
    self.callbacks[wire].append(callback)

  def emit(self, wire, value):
    self.wires[wire] = value
    for cb in self.callbacks[wire]:
      cb(value)


class BrokenAdder:
  '''
  A N-bit adder can be implemented with XOR/AND/OR this way:

  x_0 XOR y_0 -> z_0
  x_0 AND y_0 -> c_0

  for i in [1, n-1]:
    x_i XOR y_i -> ra_i
    ra_i XOR c_i-1 -> z_i
    ra_i AND c_i-1 -> rb_i
    x_i AND y_i -> rc_i
    rb_i OR rc_i -> c_i

  z_n = c_n-1

  that's 2 + 5(n - 1) gates.
  Input contains 222 gates and x and y are 45 bits, which matches (2 + 5*44 = 222)
  So we assume this was the implementation and try to find corresponding gates
  '''

  def __init__(self, s):
    self.carries = {}
    self.sums = {}
    self.ras = {}
    self.rbs = {}
    self.rcs = {}
    self.swaps = set()
    self.wcount = 0
    wires = set()

    self.gates = None
    for l in s.strip().splitlines():
      if self.gates is not None:
        operation, dest = l.split(' -> ')
        l, op, r = operation.split(' ')
        self.gates.append((dest, op, {l, r}))
        for w in (dest, l, r):
          wires.add(w)
      elif l == '':
        self.gates = []
      else:
        self.wcount += 1

    self.bits = max([int(w[1:]) for w in wires if w.startswith('x')]) + 1

  def find(self, left, right, op, expected=None):
    for d, o, i in self.gates:
      if o == op and i == {left, right}:
        if expected is not None and expected != d:
          # found correct op, but output is wrong: swap it
          self.swap(expected, d)
          return expected
        return d

    if expected is not None:
      for d, o, i in self.gates:
        if o == op and d == expected and (left in i or right in i):
          # found expected op and output with 1 input wrong, swap it
          if left in i:
            self.swap(right, list(i.difference({left}))[0])
          else:
            self.swap(left, list(i.difference({right}))[0])
          return expected

  def swap(self, a, b):
    self.swaps.add(a)
    self.swaps.add(b)

    fixed = []
    for g in self.gates:
      (d, o, i) = g
      if d == a:
        fixed.append((b, o, i))
      elif d == b:
        fixed.append((a, o, i))
      else:
        fixed.append(g)
    self.gates = fixed

    for d in (self.carries, self.sums, self.ras, self.rbs, self.rcs):
      for bit, value in list(d.items()):
        if value == a:
          d[bit] = b
        elif value == b:
          d[bit] = a

  def check(self):
    def w(prefix, index):
      return f'{prefix}{index:02d}'

    for bit in range(self.bits):
      if bit == 0:
        self.sums[bit] = self.find(w('x', bit), w('y', bit), 'XOR', w('z', bit))
        self.carries[bit] = self.find(w('x', bit), w('y', bit), 'AND')
      else:
        self.ras[bit] = self.find(w('x', bit), w('y', bit), 'XOR')
        self.sums[bit] = self.find(self.ras[bit], self.carries[bit - 1], 'XOR', w('z', bit))
        self.rcs[bit] = self.find(w('x', bit), w('y', bit), 'AND')
        self.rbs[bit] = self.find(self.ras[bit], self.carries[bit - 1], 'AND')
        self.carries[bit] = self.find(self.rbs[bit], self.rcs[bit], 'OR')

        if bit == self.bits - 1:
          if self.carries[bit] != w('z', bit + 1):
            self.swap(self.carries[bit], w('z', bit + 1))

    return ','.join(sorted(self.swaps))
      
def part1(s):
  dev = Device(s)
  dev.run()
  return dev.result()

def part2(s):
  adder = BrokenAdder(s)
  if adder.wcount == 10:
    return 'n/a for test'

  return adder.check()

run_day(24, part1, part2, reader='string')
