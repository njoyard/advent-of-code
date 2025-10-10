// Day-Specific Classes

class Day9Rope {
  moves = {
    'R': { dx: 1, dy: 0 },
    'L': { dx: -1, dy: 0 },
    'U': { dx: 0, dy: -1 },
    'D': { dx: 0, dy: 1 }
  }

  styles = {}

  constructor(nodes = 2, forcedBoundaries) {
    this.nodes = []

    for (let i = 0; i < nodes; i++) {
      this.nodes.push({
        x: 0,
        y: 0,
        index: i,
        isTail: i === nodes - 1
      })

      let ratio = i / (nodes - 1)
      let green = Math.floor(255 * (1 - ratio))
      let red = Math.floor(255 * ratio)

      this.styles[`${i + 1}`] = { type: 'rdot', color: `rgb(${red}, ${green}, 0)` }
    }

    this.ropeBoard = new NDimensionBoard()
    this.tailVisitedBoard = new NDimensionBoard()

    if (forcedBoundaries) {
      let { minX, minY, maxX, maxY } = forcedBoundaries

      for (let board of [this.ropeBoard, this.tailVisitedBoard]) {
        board.set(undefined, minX, minY)
        board.set(undefined, maxX, maxY)
      }
    }

    this.ropeBoard.set(1, 0, 0)
    this.tailVisitedBoard.set(1, 0, 0)
  }

  get visited() {
    return this.tailVisitedBoard.count((value) => value === 1)
  }

  moveNode(index, dx, dy) {
    let node = this.nodes[index]

    node.x += dx
    node.y += dy

    if (node.isTail) {
      // Mark tail position as visited
      this.tailVisitedBoard.set(1, node.x, node.y)
    } else {
      let next = this.nodes[index + 1]
      let distanceX = node.x - next.x
      let distanceY = node.y - next.y

      // Move next node
      if (Math.max(Math.abs(distanceX), Math.abs(distanceY)) > 1) {
        this.moveNode(index + 1, Math.sign(distanceX), Math.sign(distanceY))
      }
    }
  }

  move(direction) {
    // Clear current positions on board
    for (let node of this.nodes) {
      this.ropeBoard.set(undefined, node.x, node.y)
      let v = this.tailVisitedBoard.get(node.x, node.y)
      if (!v) {
        this.tailVisitedBoard.set(' ', node.x, node.y)
      }
    }

    // Move head
    let { dx, dy } = this.moves[direction]
    this.moveNode(0, dx, dy)

    // Reset current positions on board
    for (let node of this.nodes) {
      let current = this.ropeBoard.get(node.x, node.y)

      if (current === undefined || current > node.index + 1) {
        this.ropeBoard.set(node.index + 1, node.x, node.y)
      }
    }
  }

  async draw() {
    await this.tailVisitedBoard.draw2D({
      '1': { type: 'rect', color: '#888' },
      ' ': { type: 'rect', color: '#000' }
    })

    await this.ropeBoard.draw2D(this.styles)
  }
}

class Day10VM {
  crtWidth = 40
  crtHeight = 6

  style = {
    '.': { type: 'rect', color: viz.t.black },
    '#': { type: 'rect', color: viz.t.yellow }
  }

  reset() {
    this.x = 1
    this.ip = 0
    this.cycles = 0

    this.crt = new NDimensionBoard()

    for (let x = 0; x < Math.max(this.crtWidth, this.crtHeight); x++) {
      for (let y = 0; y < Math.max(this.crtWidth, this.crtHeight); y++) {
        this.crt.set(undefined, x, y)
      }
    }

    for (let x = 0; x < this.crtWidth; x++) {
      for (let y = 0; y < this.crtHeight; y++) {
        this.crt.set('.', x, y)
      }
    }
  }

  get signalStrength() {
    return this.cycles * this.x
  }

  load(program) {
    this.instructions = program.map(line => this.parse(line))
    this.reset()
  }

  parse(line) {
    if (line === 'noop') {
      return { op: 'noop', cycles: 1 }
    } else if (line.startsWith('addx ')) {
      return { op: 'addx', cycles: 2, value: Number(line.replace(/addx /, '')) }
    } else {
      throw `Illegal: ${line}`
    }
  }

  step(callback) {
    let cur = this.instructions[this.ip]

    if (!cur) {
      throw 'Finished'
    }

    cur.cycles--
    this.cycles++

    let crtX = (this.cycles - 1) % this.crtWidth
    let crtY = (this.cycles - 1 - crtX) / this.crtWidth

    if (callback) {
      callback()
    }

    if (crtX >= this.x - 1 && crtX <= this.x + 1) {
      this.crt.set('#', crtX, crtY)
    } else {
      this.crt.set('.', crtX, crtY)
    }

    if (cur.cycles === 0) {
      this.ip++

      if (cur.op === 'addx') {
        this.x += cur.value
      }
    }
  }

  stepUntil(cycles, callback) {
    while (this.cycles < cycles) {
      this.step(this.cycles === cycles - 1 ? callback : null)
    }
  }

  async run(draw) {
    if (draw) await this.draw()

    while (this.ip < this.instructions.length) {
      this.step()
      if (draw) await this.draw()
    }
  }

  async draw() {
    await this.crt.draw2D(this.style, 0, true)
  }

  getScreenASCII() {
    let rows = []

    for (let y = 0; y < this.crtHeight; y++) {
      let row = ''
      for (let x = 0; x < this.crtWidth; x++) {
        row = `${row}${this.crt.get(x, y)}`
      }
      rows.push(row)
    }

    return rows.join('\n')
  }
}

class Day11WorryNumber {
  /*
  you can figure out the following by reading the input
  - all tests are "is the number divisible by <PRIME NUMBER>", with each monkey having a different prime
  - all operations are either OLD + number, OLD * number, or squaring OLD
  - you never actually need the values - only the remainder in the division by each prime
  
  initialization is done as follows:
  - get the list of all primes used in tests
  - transform each item worry value into the list of remainders in the division by each of those primes

  implementing the test "divisible by X" is just a check of "is the remainder by X equal to zero"

  implementing operations is done as follows:
  - adding N: turn each remainder % PRIME into (remainder + N) % PRIME
      if old = prime*a1 + r1
       and N  = prime*a2 + r2
       and r1 + r2 = prime*a3 + r3
      then old + N = prime * (a1 + a2) + r1 + r2
                   = prime * (a1 + a2 + a3) + r3
  - multiplying by N: turn each remainder % PRIME into (remainder * N) % PRIME
      if old = prime * a1 + r1
       and r1 * N = prime * a2 + r2
      then old * N = prime * a1 * N + r1 * N
                   = prime * (a1 * N + a2) + r2
  - squaring: turn each remainder % PRIME into (remainder * remainder) % PRIME
      if old = prime * a1 + r1
       and r1 * r1 = prime * a2 + r2
      then old * old = (prime * a1 + r1) * (prime * a1 + r1)
                     = prime * (a1 * prime * a1 + a1 * r1 + r1 * a1) + r1 * r1
                     = prime * (a1 * prime * a1 + a1 * r1 + r1 * a1 + a2) + r2

  note: you cannot (easily) do part 1 this way, because division by 3 is a lot more trickier to apply to
  remainders. you have to do part 1 with values.
  */

  constructor(value, primes) {
    if (typeof value === 'object') {
      this.remainders = value
    } else {
      this.remainders = {}

      for (let prime of primes) {
        this.remainders[prime] = value % prime
      }
    }
  }

  isDivisibleBy(number) {
    if (!(number in this.remainders)) {
      throw new Error(`Unknown divisibility by ${number}`)
    }

    return this.remainders[number] === 0
  }

  add(value) {
    let newRemainders = {}

    for (let [prime, remainder] of Object.entries(this.remainders)) {
      prime = Number(prime)
      newRemainders[prime] = (remainder + value) % prime
    }

    return new Day11WorryNumber(newRemainders)
  }

  multiply(value) {
    let newRemainders = {}

    if (value instanceof Day11WorryNumber) {
      if (value !== this) {
        throw new Error(`Unimplemented multiplication by other Day11WorryNumber`)
      }

      for (let [prime, remainder] of Object.entries(this.remainders)) {
        prime = Number(prime)
        newRemainders[prime] = (remainder * remainder) % prime
      }
    } else {
      for (let [prime, remainder] of Object.entries(this.remainders)) {
        prime = Number(prime)
        newRemainders[prime] = (remainder * value) % prime
      }
    }

    return new Day11WorryNumber(newRemainders)
  }
}

class Day11Monkey {
  constructor(game, { id, items, op, test, wop, wtest }, primes) {
    Object.assign(this, {
      game, id, items, op, test, wop, wtest,
      inspected: 0,
      witems: items.map(item => new Day11WorryNumber(item, [...primes]))
    })
  }

  playTurn() {
    while (this.items.length) {
      // Inspect item
      let item = this.items.shift()
      this.inspected++

      // Compute new worry level
      let worry = this.op(item)

      // Divide worry by 3
      worry = Math.floor(worry / 3)

      // Find target monkey
      let target = this.test(worry)

      // Throw to target monkey
      this.game.monkeys[target].items.push(worry)
    }
  }

  playTurnForRealzies() {
    while (this.witems.length) {
      // Inspect item
      let item = this.witems.shift()
      this.inspected++

      // Compute new worry level
      let worry = this.wop(item)

      // Find target monkey
      let target = this.wtest(worry)

      // Throw to target monkey
      this.game.monkeys[target].witems.push(worry)
    }
  }
}

class Day11Monkeys {
  constructor(lines) {
    let monkeys = []
    let primes = new Set()
    let monkey

    function buildOp(left, op, right) {
      return function (old) {
        let lvalue = left === 'old' ? old : Number(left)
        let rvalue = right === 'old' ? old : Number(right)

        return op === '+' ? lvalue + rvalue : lvalue * rvalue
      }
    }

    function buildWOp(left, op, right) {
      return function (old) {
        let lvalue = left === 'old' ? old : Number(left)
        let rvalue = right === 'old' ? old : Number(right)

        return op === '+' ? lvalue.add(rvalue) : lvalue.multiply(rvalue)
      }
    }

    function buildTest(divby, iftrue, iffalse) {
      return function (worry) {
        if (worry % divby === 0) {
          return iftrue
        } else {
          return iffalse
        }
      }
    }

    function buildWTest(divby, iftrue, iffalse) {
      return function (worry) {
        if (worry.isDivisibleBy(divby)) {
          return iftrue
        } else {
          return iffalse
        }
      }
    }

    for (let line of lines) {
      if (line.startsWith('Monkey')) {
        monkey = {
          id: Number(line.replace('Monkey ', '').replace(':', ''))
        }

        monkeys.push(monkey)
      }

      if (line.startsWith('  Starting items:')) {
        monkey.items = line.split(': ')[1].split(', ').map(Number)
      }

      if (line.startsWith('  Operation')) {
        let [, left, op, right] = line.match(/new = (old|\d+) ([+*]) (old|\d+)/)
        monkey.op = buildOp(left, op, right)
        monkey.wop = buildWOp(left, op, right)
      }

      if (line.startsWith('  Test:')) {
        let [, number] = line.match(/divisible by (\d+)/)
        monkey.divby = Number(number)
        primes.add(Number(number))
      }

      if (line.startsWith('    If true:')) {
        let [, tomonkey] = line.match(/throw to monkey (\d+)/)
        monkey.iftrue = Number(tomonkey)
      }

      if (line.startsWith('    If false:')) {
        let [, tomonkey] = line.match(/throw to monkey (\d+)/)
        monkey.test = buildTest(monkey.divby, monkey.iftrue, Number(tomonkey))
        monkey.wtest = buildWTest(monkey.divby, monkey.iftrue, Number(tomonkey))
      }
    }

    this.monkeys = monkeys.map(data => new Day11Monkey(this, data, primes))
  }

  playRound(highWorry = false) {
    for (let monkey of this.monkeys) {
      if (highWorry) {
        monkey.playTurnForRealzies()
      } else {
        monkey.playTurn()
      }
    }
  }

  dump() {
    return this.monkeys.map((m, index) => `Monkey ${index}: ${m.items.join(', ')}`).join('\n')
  }

  get levels() {
    return this.monkeys.map((m) => m.inspected).join(', ')
  }

  get business() {
    return this.monkeys.map((m) => m.inspected).sort((a, b) => b - a).slice(0, 2).reduce((product, value) => product * value, 1)
  }
}

class Day12HeightMap {
  styles = {}

  constructor(lines) {
    this.map = new NDimensionBoard()
    this.lowestPoints = []

    let min = 'a'.charCodeAt(0)
    let max = 'z'.charCodeAt(0)

    for (let i = min; i <= max; i++) {
      let level = 100 * (i - min) / (max - min)
      this.styles[String.fromCharCode(i)] = { type: 'rect', color: `hsl(0, 0%, ${level}%)` }
    }

    let width = lines[0].length

    this.map.set(undefined, width, width / 1.5)

    for (let y = 0; y < lines.length; y++) {
      let line = lines[y]

      for (let x = 0; x < line.length; x++) {
        let char = line[x]

        if (char === 'S') {
          char = 'a'
          this.startX = x
          this.startY = y
        }

        if (char === 'E') {
          char = 'z'
          this.goalX = x
          this.goalY = y
        }

        if (char === 'a') {
          this.lowestPoints.push([x, y])
        }

        this.map.set(char, x, y)
      }
    }
  }

  async draw(path) {
    await this.map.draw2D(this.styles)

    if (path) {
      for (let [x, y] of path) {
        viz.at(x, y, { type: 'rdot', color: '#00f', layer: 1 })
      }
    }

    viz.at(this.startX, this.startY, { type: 'rdot', color: '#f00', layer: 2 })
    viz.at(this.goalX, this.goalY, { type: 'rdot', color: '#0f0', layer: 2 })
  }

  findPath(startingPoint = null) {
    let serialize = (x, y) => `${x},${y}`
    let deserialize = (p) => typeof p === 'string' ? p.split(',').map(Number) : p

    let deltas = [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }]

    let distance = (a, b) => {
      let [ax, ay] = deserialize(a)
      let [bx, by] = deserialize(b)

      let dx = ax - bx
      let dy = ay - by

      return Math.sqrt(dx * dx + dy * dy)
    }

    let heuristic = (p) => distance(p, [this.goalX, this.goalY])

    let neighbours = (p) => {
      let [cx, cy] = deserialize(p)
      let value = this.map.get(cx, cy).charCodeAt(0)

      return deltas
        .map(({ dx, dy }) => [cx + dx, cy + dy])
        .filter(([nx, ny]) => {
          let nvalue = this.map.get(nx, ny)

          // Out of bounds
          if (nvalue === undefined) {
            return false
          }

          // Only valid if at most one above current point value
          nvalue = nvalue.charCodeAt(0)
          return nvalue <= value + 1
        })
        .map(([nx, ny]) => serialize(nx, ny))
    }

    let path = astar(
      startingPoint || serialize(this.startX, this.startY),
      serialize(this.goalX, this.goalY),
      neighbours,
      distance,
      heuristic
    )

    if (!path) {
      throw new Error('no path')
    } else {
      return path.map(p => deserialize(p))
    }
  }

  findShortestPath() {
    let shortestLength = Infinity
    let shortestPath

    for (let [x, y] of this.lowestPoints) {
      let path

      try {
        path = this.findPath(`${x},${y}`)
      } catch {
        continue
      }

      if (path.length < shortestLength) {
        shortestLength = path.length
        shortestPath = path
      }
    }

    return shortestPath
  }
}

class Day14Cave {
  styles = {
    '+': { type: 'rect', color: '#f00' },
    '#': { type: 'rect', color: '#888' },
    'o': { type: 'rdot', color: viz.t.yellow },
    ' ': { type: 'rect', color: viz.t.black },
  }

  constructor(lines) {
    let board = this.board = new NDimensionBoard()

    // Source
    board.set('+', 500, 0)

    // Rock lines
    for (let line of lines) {
      let prev
      for (let point of line.split(' -> ')) {
        let [x, y] = point.split(',').map(Number)

        if (prev) {
          this.rockLine(prev.x, prev.y, x, y)
        }

        prev = { x, y }
      }
    }

    this.movingSand = null
    this.settled = 0
    this.bottom = board.boundaries[1].max + 1
    this.reachedBottom = false
    this.settledOnSource = false

    // Force boundaries
    board.set(undefined, 500 - this.bottom - 4, 2 * this.bottom + 4)
    board.set(undefined, 500 + this.bottom + 4, 2 * this.bottom + 4)
  }

  rockLine(fromX, fromY, toX, toY) {
    if (fromX === toX) {
      let dy = Math.sign(toY - fromY)
      for (let y = fromY; y != toY + dy; y += dy) {
        this.board.set('#', fromX, y)
      }
    }

    if (fromY === toY) {
      let dx = Math.sign(toX - fromX)
      for (let x = fromX; x != toX + dx; x += dx) {
        this.board.set('#', x, fromY)
      }
    }
  }

  isBlocked(x, y, useFloor) {
    if (useFloor && y >= this.bottom + 1) return true

    let value = this.board.get(x, y)
    return value && value !== ' '
  }

  step(useFloor) {
    if (this.reachedBottom) {
      throw new Error('Reached bottom, cannot step')
    }

    if (this.settledOnSource) {
      throw new Error('Source is blocked, cannot step')
    }

    if (this.movingSand) {
      let [x, y] = this.movingSand

      if (!useFloor && (y + 1 >= this.bottom)) {
        this.reachedBottom = true
        return
      }

      if (!this.isBlocked(x, y + 1, useFloor)) {
        this.board.set(' ', x, y)
        this.movingSand = [x, y + 1]
        this.board.set('o', x, y + 1)
        return
      }

      if (!this.isBlocked(x - 1, y + 1, useFloor)) {
        this.board.set(' ', x, y)
        this.movingSand = [x - 1, y + 1]
        this.board.set('o', x - 1, y + 1)
        return
      }

      if (!this.isBlocked(x + 1, y + 1, useFloor)) {
        this.board.set(' ', x, y)
        this.movingSand = [x + 1, y + 1]
        this.board.set('o', x + 1, y + 1)
        return
      }

      if (x === 500 && y === 0) {
        this.settledOnSource = true
      }

      this.movingSand = null
      this.settled++
    } else {
      this.movingSand = [500, 0]
      this.board.set('o', 500, 0)
    }
  }

  async run(draw = false, useFloor = false) {
    while (!this.reachedBottom && !this.settledOnSource) {
      let prevSettled = this.settled
      this.step(useFloor)

      if (draw === 'step'
        || (draw === 'settled' && prevSettled !== this.settled)
        || (typeof draw === 'number' && prevSettled !== this.settled && (this.settled % draw === 0))
      ) {
        await this.draw()
      }
    }

    if (typeof draw === 'number') {
      await this.draw()
    }

    return this.settled
  }

  async draw() {
    await this.board.draw2D(this.styles, 0, true)
    viz.at(500 - this.board.boundaries[0].min, 0, { type: 'rect', color: '#f00', layer: 1 })
  }
}

class Day16Valves {
  constructor(data) {
    this.valves = {}

    for (let { valve, flow, valves } of data) {
      this.valves[valve] = { flow, neighbours: valves }
    }

    this.openableValves = data.filter(d => d.flow).map(d => d.valve)

    this.flows = { 0: 0 }
    this.maxPressure = {}
    this.maxPressure2 = {}

    this.setupBitfields()
    this.setupPaths()
  }

  setupBitfields() {
    let valveBits = this.valveBits = {}
    let bitValves = this.bitValves = {}
    this.allOpenBits = 0

    for (let i = 0; i < this.openableValves.length; ++i) {
      let value = 1 << i
      let valve = this.openableValves[i]

      this.allOpenBits |= value
      valveBits[valve] = value
      bitValves[value] = valve
    }
  }

  setupPaths() {
    let valves = ['AA', ...this.openableValves]
    this.shortestPaths = {}

    for (let i = 0; i < valves.length - 1; i++) {
      let from = valves[i]

      for (let j = i + 1; j < valves.length; j++) {
        let to = valves[j]

        let shortestPath = astar(from, to,
          // neighbours
          (valve) => this.valves[valve].neighbours,
          // guessed distance
          (a, b) => {
            if (a === b) return 0
            if (this.valves[a].neighbours.includes[b]) return 1
            return 100
          },
          // null heuristic (dijkstra)
          (a) => 0
        )

        this.shortestPaths[`${from}-${to}`] = shortestPath.length

        if (from !== 'AA') {
          this.shortestPaths[`${to}-${from}`] = shortestPath.length
        }
      }
    }
  }

  flowFor(openValvesBitfield) {
    if (!this.flows[openValvesBitfield]) {
      this.flows[openValvesBitfield] =
        this.openableValves
          .filter(valve => this.valveBits[valve] & openValvesBitfield)
          .reduce((total, valve) => total + this.valves[valve].flow, 0)
    }

    return this.flows[openValvesBitfield]
  }

  findMaxPressureRelief(timeLeft, currentValve = 'AA', openValves = 0, openableValves, openableBitfield) {
    if (timeLeft === 0) {
      return 0
    }

    if (!openableValves) {
      openableValves = this.openableValves
    }

    if (!openableBitfield) {
      openableBitfield = openableValves.reduce((bits, valve) => bits | this.valveBits[valve], 0)
    }

    let key = `${timeLeft}-${currentValve}-${openValves}-${openableBitfield}`

    if (!this.maxPressure[key]) {
      let flow = this.flowFor(openValves)

      // Maximum is at least what we get without opening more valves
      let max = flow * timeLeft

      let closedValves = openableValves.filter(valve => !(openValves & this.valveBits[valve]))

      for (let targetValve of closedValves) {
        let pathLength = this.shortestPaths[`${currentValve}-${targetValve}`]

        if (pathLength < timeLeft) {
          max = Math.max(
            max,
            flow * pathLength + this.findMaxPressureRelief(
              timeLeft - pathLength,
              targetValve,
              openValves | this.valveBits[targetValve],
              openableValves,
              openableBitfield
            )
          )
        }
      }

      this.maxPressure[key] = max
    }

    return this.maxPressure[key]
  }

  findMaxPressureRelief2() {
    let max = -Infinity
    let time = 26
    let myValvesCombinations = []

    myValvesCombinations.push(...combinations(this.openableValves, Math.floor(this.openableValves.length / 2)))

    let count = 0
    let percent = 0

    for (let myValves of myValvesCombinations) {
      let otherValves = this.openableValves.filter(valve => !myValves.includes(valve))

      let myMaxRelief = this.findMaxPressureRelief(time, 'AA', 0, myValves)
      let otherMaxRelief = this.findMaxPressureRelief(time, 'AA', 0, otherValves)

      if (myMaxRelief + otherMaxRelief > max) {
        max = myMaxRelief + otherMaxRelief
      }

      count++
      let newPercent = Math.floor(100 * count / myValvesCombinations.length)

      if (newPercent !== percent) {
        percent = newPercent
        console.log(`${percent}%`)
      }
    }

    return max
  }
}

class Day17Tetris {
  rocks = [
    ['@@@@'],
    [' @ ',
      '@@@',
      ' @ '],
    ['  @',
      '  @',
      '@@@'],
    ['@',
      '@',
      '@',
      '@'],
    ['@@',
      '@@']
  ]

  styles = {
    '@': { type: 'rect', color: '#f00' },
    '#': { type: 'rect', color: '#00f' },
    ' ': { type: 'rect', color: '#000' },
    '-': { type: 'rect', color: '#0f0' }
  }

  constructor([moves]) {
    this.board = new NDimensionBoard()

    for (let x = 0; x < 7; x++) {
      this.board.set('-', x, 0)
    }

    this.moves = moves

    // Indices for next move and next rock to fall
    this.moveIndex = 0
    this.rockIndex = 0

    // Number of settled rocks
    this.settled = 0

    // Current max height
    this.height = 0

    // Current falling rock
    this.fallingRock = null

    // Marker for next operation on falling rock
    this.fallingRockPushed = false

    // History of deltas between each rocks spawn and settling positions (most recent first)
    this.rockMovements = []

    // History of max heights as each rock settled (most recent first)
    this.heights = []
  }

  async draw() {
    await this.board.draw2D(this.styles)
  }

  async step(draw = false) {
    if (this.fallingRock) {
      if (this.fallingRockPushed) {
        this.fall()
      } else {
        this.push()
      }
    } else {
      this.spawn()
    }

    if (draw) {
      await this.draw()
    }
  }

  fall() {
    let { x, y, spawnX, spawnY } = this.fallingRock
    if (this.rockOverlaps(x, y - 1)) {
      this.commitToBoard('settle')
      this.settled++
      this.height = Math.max(this.height, y)
      this.fallingRock = null

      this.rockMovements.unshift(`${spawnX - x},${spawnY - y}`)
      this.heights.unshift(this.height)

      this.findMovementPattern()
    } else {
      this.commitToBoard('clear')
      this.fallingRock.y -= 1
      this.commitToBoard('draw')
    }

    this.fallingRockPushed = false
  }

  push() {
    let move = this.moves[this.moveIndex]
    this.moveIndex = (this.moveIndex + 1) % this.moves.length

    let { x, y } = this.fallingRock
    let dx = move === '<' ? -1 : 1


    if (!this.rockOverlaps(x + dx, y)) {
      this.commitToBoard('clear')
      this.fallingRock.x += dx
      this.commitToBoard('draw')
    }

    this.fallingRockPushed = true
  }

  spawn() {
    let rock = this.rocks[this.rockIndex]
    this.rockIndex = (this.rockIndex + 1) % this.rocks.length

    this.fallingRockPushed = false
    this.fallingRock = {
      rock,
      height: rock.length,
      width: rock[0].length
    }

    // Coordinates of the top left 
    this.fallingRock.x = this.fallingRock.spawnX = 2
    this.fallingRock.y = this.fallingRock.spawnY = this.height + 3 + this.fallingRock.height

    this.commitToBoard('draw')
  }

  rockOverlaps(x, y) {
    let { rock, height, width } = this.fallingRock

    if (x < 0 || x + width > 7) return true

    for (let i = 0; i < width; ++i) {
      for (let j = 0; j < height; ++j) {
        let value = rock[j][i]

        if (value === '@' && ['#', '-'].includes(this.board.get(x + i, -(y - j)))) {
          return true
        }
      }
    }

    return false
  }

  // op: draw/clear/settle
  commitToBoard(op = 'draw') {
    let { rock, height, width, x, y } = this.fallingRock

    for (let i = 0; i < width; ++i) {
      for (let j = 0; j < height; ++j) {
        let value = rock[j][i]

        // never draw empty squares
        if (value === ' ') continue

        // clear falling rock
        if (op === 'clear' && value === '@') value = ' '

        // settle falling rock
        if (op === 'settle' && value === '@') value = '#'

        this.board.set(value, x + i, -(y - j))
      }
    }
  }

  findMovementPattern(minPatternSize = 10, maxPatternSize = 20000, minRepeats = 5) {
    let movements = this.rockMovements
    let [lastMovement] = movements
    let patternSize = movements.indexOf(lastMovement, 1)

    if (
      patternSize !== -1 // last movement was already done before
      && patternSize >= minPatternSize // and more than min steps before
      && patternSize <= maxPatternSize // and less than max steps before
      && movements.length > minRepeats * patternSize // and we can see enough repeats already
    ) {
      for (let i = 2; i <= minRepeats; i++) {
        if (movements[i * patternSize] !== lastMovement) {
          // movement is not repeating
          return
        }
      }

      this.patternSize = patternSize
    }
  }

  async runToSettled(settled, draw) {
    let steps = 0
    while (this.settled < settled) {
      await this.step(draw === 'step')

      steps++

      if (typeof draw === 'number' && steps % draw === 0) await this.draw()
    }

    if (draw === 'end' || typeof draw === 'number') await this.draw()

    return this.height
  }

  async findHeightAfter(settled, draw) {
    let steps = 0
    while (this.settled < settled && !this.patternSize) {
      await this.step(draw === 'step')
      steps++
      if (typeof draw === 'number' && steps % draw === 0) await this.draw()
    }

    if (this.settled === settled) {
      // No pattern found but reached the expected settled count
      if (draw) await this.draw()
      return this.height
    } else {
      // We have a pattern
      let heightSoFar = this.height
      let leftToSettle = settled - this.settled
      let patternsLeft = Math.floor(leftToSettle / this.patternSize)
      let additionalSteps = leftToSettle % this.patternSize

      console.group('found pattern with size', this.patternSize)
      console.log('height so far is', heightSoFar)
      console.log(this.settled, 'settled of', settled)
      console.log(leftToSettle, 'steps left =', patternsLeft, 'patterns +', additionalSteps, 'steps')

      // We could have saved heights to compute the height delta of each pattern step (and of the full pattern)
      // but I'm lazy, so we'll just run another pattern + additional steps and compute the height diffs here
      let currentSettled = this.settled
      while (this.settled < currentSettled + this.patternSize) {
        await this.step(draw === 'step')
      }

      let patternHeight = this.height - heightSoFar
      let finalHeight = heightSoFar + patternHeight * patternsLeft

      console.log('height after 1 pattern is', this.height, 'which gives us a pattern height of', patternHeight)
      console.log('final height before final steps will be', finalHeight)

      heightSoFar = this.height
      currentSettled = this.settled
      while (this.settled < currentSettled + additionalSteps) {
        await this.step(draw === 'step')
      }

      let additionalHeight = this.height - heightSoFar
      finalHeight += additionalHeight

      console.log('final steps added height', additionalHeight)
      console.log('final height is', finalHeight)

      if (draw) await this.draw()

      console.groupEnd()
      return finalHeight
    }

  }
}

class Day18Droplets {
  constructor(lines) {
    this.board = new NDimensionBoard()
    this.droplets = lines.map(line => {
      let [x, y, z] = line.split(',').map(Number)
      this.board.set('#', x, y, z)
      return [x, y, z]
    })
  }

  get surfaceArea() {
    // Count 6 - the number of '#' neighbours for each droplet
    return this.droplets.reduce(
      (area, [x, y, z]) => area + 6 - this.board.adjNeighbours(x, y, z).filter(value => value === '#').length,
      0
    )
  }

  getOutsideSurfaceArea() {
    // Expand the board by 1 unit in all directions

    let [{ min: minX, max: maxX }, { min: minY, max: maxY }, { min: minZ, max: maxZ }] = this.board.boundaries

    this.board.set(undefined, minX - 1, minY - 1, minZ - 1)
    this.board.set(undefined, maxX + 1, maxY + 1, maxZ + 1)

    minX--
    minY--
    minZ--
    maxX++
    maxY++
    maxZ++

    // Flood fill the outside with 'O' starting at minX,Y,Z

    let cursors = [[minX, minY, minZ]]
    this.board.set('O', minX, minY, minZ)

    while (cursors.length) {
      let [x, y, z] = cursors.shift()

      for (let [dx, dy, dz] of this.board.adjNeighboursDeltas) {
        let tx = x + dx
        let ty = y + dy
        let tz = z + dz

        if (tx >= minX && ty >= minY && tz >= minZ && tx <= maxX && ty <= maxY && tz <= maxZ && this.board.get(tx, ty, tz) === undefined) {
          this.board.set('O', tx, ty, tz)
          cursors.push([tx, ty, tz])
        }
      }
    }

    // Compute the outside area by counting 'O' neighbours of each droplet
    return this.droplets.reduce(
      (area, [x, y, z]) => area + this.board.adjNeighbours(x, y, z).filter(value => value === 'O').length,
      0
    )
  }
}

class Day19Mining {
  constructor(lines, id) {
    this.id = id
    this.blueprints = lines.map(line => {
      let [, id, oreOreCost, clayOreCost, obsOreCost, obsClayCost, geoOreCost, geoObsCost] =
        line.match(/(\d+):.*(\d+) ore.*(\d+) ore.*(\d+) ore and (\d+) clay.*(\d+) ore and (\d+) obsidian/).map(Number)

      return {
        id,
        recipes: {
          geode: { ore: geoOreCost, clay: 0, obsidian: geoObsCost },
          obsidian: { ore: obsOreCost, clay: obsClayCost, obsidian: 0 },
          clay: { ore: clayOreCost, clay: 0, obsidian: 0 },
          ore: { ore: oreOreCost, clay: 0, obsidian: 0 },
          none: { ore: 0, clay: 0, obsidian: 0 },
        }
      }
    })
  }

  maximizeGeodes(timeAvailable, recipes, subid) {
    let cache = {}

    let computed = 0
    let hits = 0
    let start = performance.now()
    let thisId = this.id

    // Compute the amount of robots that produce enough resources to build any robot each turn
    let [maxOre, maxClay, maxObs] = ['ore', 'clay', 'obsidian'].map(resource => Math.max(...Object.values(recipes).map(r => r[resource])))

    function maximizeDynamic(timeLeft, oreRobots, clayRobots, obsRobots, geoRobots, ore, clay, obsidian, buildingRobot) {
      if (timeLeft === 0) {
        return 0
      }

      let key = [
        timeLeft,
        [oreRobots, clayRobots, obsRobots, geoRobots].join(','),
        [ore, clay, obsidian].join(','),
        buildingRobot
      ].join('-')


      if (!(key in cache)) {

        let maxGeodes = 0

        // Max geodes we could collect if we managed to build a geode robot each subsequent turn
        let couldIdeallyCollect = geoRobots * timeLeft + timeLeft * (timeLeft + 1) / 2

        switch (buildingRobot) {
          case 'ore': oreRobots++; break
          case 'clay': clayRobots++; break
          case 'obsidian': obsRobots++; break
          case 'geode': geoRobots++; break
        }

        for (let [robot, { ore: oreCost, clay: clayCost, obsidian: obsCost }] of Object.entries(recipes)) {
          // Do not build robots on last step
          if (timeLeft === 1 && robot !== 'none') continue

          // Do not build obs/clay/ore on second-to-last step
          if (timeLeft === 2 && robot !== 'none' && robot !== 'geode') continue

          // Do not build more robots than we need to produce enough resources to build any robot each turn
          if (robot === 'ore' && oreRobots >= maxOre) continue
          if (robot === 'clay' && clayRobots >= maxClay) continue
          if (robot === 'obsidian' && obsRobots >= maxObs) continue

          if (oreCost <= ore && clayCost <= clay && obsCost <= obsidian) {
            maxGeodes = Math.max(maxGeodes, geoRobots + maximizeDynamic(
              timeLeft - 1,
              oreRobots, clayRobots, obsRobots, geoRobots,
              ore - oreCost + oreRobots, clay - clayCost + clayRobots, obsidian - obsCost + obsRobots,
              robot
            ))
          }
        }

        cache[key] = maxGeodes
        computed++

        if (computed % 100000 === 0) {
          console.log(
            'after', (performance.now() - start) / 1000, 's',
            'computed', computed,
            'hits', hits
          )
        }

      } else {
        hits++
      }

      return cache[key]
    }

    function maximizeDFS(timeLeft) {
      // Amount of robots that produce enough resources to build any robot each turn
      let [maxOre, maxClay, maxObs] = ['ore', 'clay', 'obsidian'].map(resource => Math.max(...Object.values(recipes).map(r => r[resource])))

      let branches = [{ timeLeft, resources: { ore: 0, clay: 0, obsidian: 0, geode: 0 }, robots: { ore: 1, clay: 0, obsidian: 0, geode: 0 } }]
      let maxGeodes = 0
      let iterations = 0

      while (branches.length) {
        let state = branches.pop()
        let { timeLeft, robots, resources } = state
        let { ore, clay, obsidian, geode } = resources
        let { ore: oreBots, clay: clayBots, obsidian: obsidianBots, geode: geodeBots } = robots

        // How much could we collect if we built 1 geode bot each turn from now
        let idealMax = geode + timeLeft * geodeBots + timeLeft * (timeLeft - 1) / 2
        if (idealMax <= maxGeodes) {
          // That's not more than our max so far, drop this branch
          continue
        }

        if (timeLeft === 1) {
          // Do not make robots on the last step
          maxGeodes = Math.max(maxGeodes, geode + geodeBots)
          continue
        }

        let mayBuild = ['geode']

        // Do not produce ore/clay/obs bots on second-to-last turn
        // Do not produce more bots than we need to mine enough resources to build any bot each step
        if (timeLeft > 2) {
          if (oreBots < maxOre) mayBuild.push('ore')
          if (clayBots < maxClay) mayBuild.push('clay')
          if (obsidianBots < maxObs) mayBuild.push('obsidian')
        }

        // Filter out recipes for which we don't have enough resources 
        let canBuild = mayBuild.filter(bot => recipes[bot].ore <= ore && recipes[bot].clay <= clay && recipes[bot].obsidian <= obsidian)

        // Branch for not building anything
        branches.push({
          timeLeft: timeLeft - 1,
          resources: {
            ore: ore + oreBots,
            clay: clay + clayBots,
            obsidian: obsidian + obsidianBots,
            geode: geode + geodeBots
          },
          robots
        })

        // Branch for each bot we can build
        for (let robot of canBuild) {
          let { ore: useOre, clay: useClay, obsidian: useObsidian } = recipes[robot]

          branches.push({
            timeLeft: timeLeft - 1,
            resources: {
              ore: ore - useOre + oreBots,
              clay: clay - useClay + clayBots,
              obsidian: obsidian - useObsidian + obsidianBots,
              geode: geode + geodeBots
            },
            robots: {
              ore: oreBots + (robot === 'ore' ? 1 : 0),
              clay: clayBots + (robot === 'clay' ? 1 : 0),
              obsidian: obsidianBots + (robot === 'obsidian' ? 1 : 0),
              geode: geodeBots + (robot === 'geode' ? 1 : 0),
            }
          })
        }

        iterations++

        if (iterations % 1000000 === 0) {
          console.log(
            thisId, subid,
            iterations, 'iterations,',
            branches.length, 'branches,',
            'max so far is', maxGeodes
          )
        }
      }

      return maxGeodes
    }

    return maximizeDFS(timeAvailable)
    //return maximizeDynamic(timeAvailable, 1, 0, 0, 0, 0, 0, 0, 0, 'none')
  }


  getQualityLevels() {
    console.group(this.id, 'quality level')

    let total = 0
    for (let { id, recipes } of this.blueprints) {
      console.group(this.id, 'blueprint', id)
      let result = this.maximizeGeodes(24, recipes, `blueprint ${id}`)
      console.log('max geodes =', result)
      total += result * id
      console.groupEnd()
    }

    console.groupEnd()
    return total
  }

  getMaxGeodes() {
    console.group(this.id, 'max geodes')

    let total = 1
    for (let { id, recipes } of this.blueprints.slice(0, 3)) {
      console.group(this.id, 'blueprint', id)
      let result = this.maximizeGeodes(32, recipes, `blueprint ${id}`)
      console.log('max geodes =', result)
      total *= result
      console.groupEnd()
    }

    console.groupEnd()
    return total
  }

}

class Day20Coords {
  constructor(lines, logLevel = 0) {
    let size = lines.length
    this.logLevel = logLevel

    class Node {
      constructor(value, dump) {
        this.value = value
        this.prev = this.next = 0
        this.dump = dump
      }

      link(other) {
        this.next = other
        other.prev = this
      }

      move() {
        // Compute number of moves
        let count = this.value % (size - 1)

        if (count === 0) {
          this.dump(2, `${this.value} does not move`)
          return
        }

        if (count < 0) {
          count += size - 1
        }

        // Remove item from the list
        this.prev.link(this.next)

        // Find new prev/next nodes
        let newNext = this.next.offset(count)
        let newPrev = newNext.prev

        // Relink item
        newPrev.link(this)
        this.link(newNext)

        this.dump(2, `${this.value} moves ${count} steps, between ${newPrev.value} and ${newNext.value}`)
      }

      offset(n, sizeMinusOne = true) {
        let modulo = sizeMinusOne ? size - 1 : size

        let count = n % modulo
        if (count < 0) {
          count += modulo
        }

        let node = this
        while (count > 0) {
          node = node.next
          count--
        }

        return node
      }
    }

    this.nodes = []

    let first = null
    let node = null

    for (let value of lines.map(Number)) {
      let n = new Node(value, (level, info) => this.dump(level, info))

      if (node) {
        node.link(n)
      } else {
        first = n
      }

      node = n
      this.nodes.push(n)
    }
    node.link(first)
  }

  dump(level, info, data) {
    if (level <= this.logLevel) {
      console.group(info)

      if (data) {
        console.log(data)
      } else {
        let start = this.nodes[0]
        let values = [start.value]
        let node = start

        while (node.next !== start) {
          node = node.next
          values.push(node.value)
        }

        console.log(values.join(', '))
      }

      console.groupEnd()
    }
  }

  mix() {
    this.dump(2, 'Initial order')

    for (let node of this.nodes) {
      node.move()
    }
  }

  getCoords() {
    let zero = this.nodes.find(n => n.value === 0)
    let offsets = [1000, 2000, 3000]

    let coords = offsets.map(o => zero.offset(o, false).value)
    this.dump(1, 'coordinates', coords.join(', '))

    return coords.reduce((sum, value) => sum + value, 0)
  }

  part1() {
    if (!this._part1) {
      this.mix()
      this._part1 = this.getCoords()
    }

    return this._part1
  }

  part2() {
    if (!this._part2) {
      let key = 811589153
      let mixes = 10

      for (let node of this.nodes) {
        node.value = key * node.value
      }

      this.dump(1, 'Initial order')

      for (let i = 0; i < mixes; i++) {
        this.mix()
        this.dump(1, `After ${i + 1} mixes`)
      }

      this._part2 = this.getCoords()
    }

    return this._part2
  }
}

class Day21Monkeys {
  ops = {
    '+': (a, b) => a + b,
    '-': (a, b) => a - b,
    '/': (a, b) => a / b,
    '*': (a, b) => a * b
  }

  constructor(lines) {
    this.data = {}

    for (let line of lines) {
      let [, monkey, value] = line.match(/^(\w+): (.*)$/)
      let number = Number(value)

      if (!isNaN(number)) {
        this.data[monkey] = number
      } else {
        this.data[monkey] = value
      }
    }
  }

  compute(monkey, data = null) {
    if (!data) {
      data = this.data
    }

    if (typeof data[monkey] === 'number') {
      return data[monkey]
    }

    let [left, op, right] = data[monkey].split(' ')

    if (left in data) {
      left = this.compute(left, data)
    }

    if (right in data) {
      right = this.compute(right, data)
    }

    if (!isNaN(Number(left)) && !isNaN(Number(right))) {
      return this.ops[op](Number(left), Number(right))
    } else {
      return `(${left} ${op} ${right})`
    }
  }

  solveHumn() {
    let data = Object.assign({}, this.data)

    data.root = data.root.replace(/\+/, '=')
    delete data.humn

    // Get root as "f(humn) = number" or "number = f(humn)"
    let [left, right] = this.compute('root', data).replace(/(^\(|\)$)/g, '').split(' = ')

    // Make sure we got the expr on the left, and number on the right
    if (!isNaN(Number(left))) {
      let value = Number(left)
      left = right
      right = value
    } else if (!isNaN(Number(right))) {
      right = Number(right)
    }

    // Helpers to invert expressions
    let invertExprOpNumber = {
      '+': (right, number) => right - number,
      '-': (right, number) => right + number,
      '*': (right, number) => right / number,
      '/': (right, number) => right * number,
    }
    let invertNumberOpExpr = {
      '+': (right, number) => right - number,
      '-': (right, number) => number - right,
      '*': (right, number) => right / number,
      '/': (right, number) => number / right
    }

    while (left !== 'humn') {
      // Remove outer parentheses
      while (left.startsWith('(') && left.endsWith(')')) {
        left = left.substr(1, left.length - 2)
      }

      console.log(`${left} = ${right}`)

      // Invert <expr OP number = right>
      let matchesExprOpNumber = left.match(/^(.+) ([+/*-]) (\d+)$/)
      if (matchesExprOpNumber) {
        let [, expr, op, number] = matchesExprOpNumber
        number = Number(number)
        left = expr
        right = invertExprOpNumber[op](right, number)
        continue
      }

      // Invert <number OP expr = right>
      let matchesNumberOpExpr = left.match(/^(\d+) ([+/*-]) (.+)$/)
      if (matchesNumberOpExpr) {
        let [, number, op, expr] = matchesNumberOpExpr
        number = Number(number)
        left = expr
        right = invertNumberOpExpr[op](right, number)
        continue
      }

      // We should never land here
      debugger
    }

    console.log(`${left} = ${right}`)

    return right
  }
}

class Day22Map {
  directions = {
    0: { dx: 1, dy: 0, arrow: '>' },
    1: { dx: 0, dy: 1, arrow: 'v' },
    2: { dx: -1, dy: 0, arrow: '<' },
    3: { dx: 0, dy: -1, arrow: '^' }
  }

  buildTopology() {
    let { edgeSize } = this

    /*
               +------+------+
               |  g   |   e  |
               |f     |     d|
               |      |  b   |
               +------+------+
               |      |
               |a    b|
               |      |
        +------+------+
        |   a  |      |
        |f     |     d|
        |      |   c  |
        +------+------+
        |      |
        |g    c|
        |   e  |
        +------+
    */

    this.topology3D = [

    ]

    /*
       1..50  51.100 101.150
             +------+------+
             |  a   |   b  |
             |c     |     c|  1..50
             |      |  b   |
             +------+------+
             |      | 
             |d    d|         51..100
             |      |
      +------+------+
      |   f  |      |
      |e     |     e|         101..150
      |      |   a  |
      +------+------+
      |      |
      |g    g|                151..200
      |   f  |
      +------+
    */

    this.topologyFlat = [
      // Edge A
      { match: (c, r) => r === 0 && c >= edgeSize + 1 && c <= 2 * edgeSize, map: (c, r) => [c, 3 * edgeSize], rotate: 0 },
      { match: (c, r) => r === 3 * edgeSize + 1 && c >= edgeSize + 1 && c <= 2 * edgeSize, map: (c, r) => [c, 1], rotate: 0 },

      // Edge B
      { match: (c, r) => r === 0 && c >= 2 * edgeSize + 1 && c <= 3 * edgeSize, map: (c, r) => [c, 50], rotate: 0 },
      { match: (c, r) => r === edgeSize + 1 && c >= 2 * edgeSize + 1 && c <= 3 * edgeSize, map: (c, r) => [c, 1], rotate: 0 },

      // Edge C
      { match: (c, r) => c === edgeSize && r >= 1 && r <= edgeSize, map: (c, r) => [3 * edgeSize, r], rotate: 0 },
      { match: (c, r) => c === 3 * edgeSize + 1 && r >= 1 && r <= edgeSize, map: (c, r) => [edgeSize + 1, r], rotate: 0 },

      // Edge D
      { match: (c, r) => c === edgeSize && r >= edgeSize + 1 && r <= 2 * edgeSize, map: (c, r) => [2 * edgeSize, r], rotate: 0 },
      { match: (c, r) => c === 2 * edgeSize + 1 && r >= edgeSize + 1 && r <= 2 * edgeSize, map: (c, r) => [edgeSize + 1, r], rotate: 0 },

      // Edge E
      { match: (c, r) => c === 0 && r >= 2 * edgeSize + 1 && r <= 3 * edgeSize, map: (c, r) => [2 * edgeSize, r], rotate: 0 },
      { match: (c, r) => c === 2 * edgeSize + 1 && r >= 2 * edgeSize + 1 && r <= 3 * edgeSize, map: (c, r) => [1, r], rotate: 0 },

      // Edge F
      { match: (c, r) => r === 2 * edgeSize && c >= 1 && c <= edgeSize, map: (c, r) => [c, 4 * edgeSize], rotate: 0 },
      { match: (c, r) => r === 4 * edgeSize + 1 && c >= 1 && c <= edgeSize, map: (c, r) => [c, 2 * edgeSize + 1], rotate: 0 },

      // Edge G
      { match: (c, r) => c === 0 && r >= 3 * edgeSize + 1 && r <= 4 * edgeSize, map: (c, r) => [edgeSize, r], rotate: 0 },
      { match: (c, r) => c === edgeSize + 1 && r >= 3 * edgeSize + 1 && r <= 4 * edgeSize, map: (c, r) => [1, r], rotate: 0 },
    ]

  }

  async draw() {
    await this.board.draw2D({
      '#': { type: 'rect', color: '#fff' },
      '.': { type: 'rect', color: '#444' }
    })

    for (let [col, row, dir] of this.trail) {
      viz.at(col, row, { type: `arrow-${this.directions[dir].arrow}`, color: '#00f', layer: 10 })
    }

  }

  constructor(lines, edgeSize = 50) {
    this.row = 1
    this.dir = 0
    this.edgeSize = edgeSize
    this.buildTopology()

    let path = lines.pop()
    lines.pop()

    let board = new NDimensionBoard()
    board.set(undefined, 0, 0)
    for (let row = 0; row < lines.length; row++) {
      for (let col = 0; col < lines[row].length; col++) {
        let value = lines[row][col]

        if (row === 0 && value === '.' && !this.col) {
          this.col = col + 1
        }

        if (value === '.' || value === '#') {
          board.set(value, col + 1, row + 1)
        }
      }
    }

    this.board = board
    this.path = path.split(/(L|R)/).map(step => (step === 'L' || step === 'R') ? step : Number(step))

    this.trail = [[this.col, this.row, this.dir]]
  }

  move(count, cube = false) {
    let topology = cube ? this.topology3D : this.topologyFlat

    while (count > 0) {
      let { dx, dy } = this.directions[this.dir]
      let nextRow = this.row + dy
      let nextCol = this.col + dx

      let edge = topology.find(e => e.match(nextCol, nextRow))

      if (this.board.get(nextRow, nextCol) === undefined && !edge) debugger
      if (this.board.get(nextRow, nextCol) !== undefined && edge) debugger

      if (edge) {
        let [nc, nr] = edge.map(nextCol, nextRow)

        nextCol = nc
        nextRow = nr
      }

      if (this.board.get(nextCol, nextRow) === '#') {
        // We hit a wall
        break
      }

      this.col = nextCol
      this.row = nextRow

      if (edge) {
        this.dir = (this.dir + edge.rotate) % 4
      }

      this.trail.push([this.col, this.row, this.dir])
      count--
    }
  }

  turn(dir) {
    if (dir === 'L') this.dir = (this.dir + 3) % 4
    if (dir === 'R') this.dir = (this.dir + 1) % 4

    this.trail.push([this.col, this.row, this.dir])
  }

  step() {
    let next = this.path.shift()

    if (typeof next === 'number') {
      this.move(next)
    } else {
      this.turn(next)
    }
  }

  async run(verbose = false) {
    while (this.path.length) {
      if (verbose) await this.draw()
      this.step()
    }

    await this.draw()
  }

  get password() {
    return 1000 * this.row + 4 * this.col + this.dir
  }
}

class Day23Field {
  directions = {
    N: { x: 0, y: -1 },
    S: { x: 0, y: 1 },
    E: { x: 1, y: 0 },
    W: { x: -1, y: 0},
    NE: { x: 1, y: -1 },
    NW: { x: -1, y: -1 },
    SE: { x: 1, y: 1 },
    SW: { x: -1, y: 1 }
  }

  consider = [
    { propose: 'N', ifEmpty: ['N', 'NE', 'NW'] },
    { propose: 'S', ifEmpty: ['S', 'SE', 'SW'] },
    { propose: 'W', ifEmpty: ['W', 'NW', 'SW'] },
    { propose: 'E', ifEmpty: ['E', 'NE', 'SE'] }
  ]

  constructor(lines, day) {
    let board = new NDimensionBoard()

    for (let y = 0; y < lines.length; y++) {
      for (let x = 0; x < lines[y].length; x++) {
        board.set(lines[y][x], x, y)
      }
    }

    this.board = board
    this.log = (x) => day.log(x)
  }

  async round(draw = false) {
    //this.log('----round----')
    //// First half : make proposals

    let proposals = new Map() // maps proposal to elf
    let discarded = new Set() // lists discarded proposals
    
    this.board.loop((value, x, y) => {
      if (value === '#') {
        // Do not move if alone
        if (Object.values(this.directions).every(({ x: dx, y: dy}) => {
          return this.board.get(x + dx, y + dy) !== '#'
        })) {
          return
        }

        for (let { propose, ifEmpty } of this.consider) {
          if (ifEmpty.every((d) => {
            let { x: dx, y: dy } = this.directions[d]
            return this.board.get(x + dx, y + dy) !== '#'
          })) {
            let { x: dx, y: dy } = this.directions[propose]
            let px = x + dx
            let py = y + dy
            let p = `${px},${py}`

            //this.log(`elf at ${x},${y} proposes ${propose} => ${p}`)

            if (!discarded.has(p)) {
              if (proposals.has(p)) {
                // Proposing the same as an other elf, discard it
                discarded.add(p)
                proposals.delete(p)
              } else {
                proposals.set(p, `${x},${y}`)
              }
            }

            break
          }
        }
      }
    })

    //// Second half : move

    for (let [dest, elf] of proposals.entries()) {
      let [dx, dy] = dest.split(',').map(Number)
      let [ex, ey] = elf.split(',').map(Number)

      //this.log(`elf at ${elf} moves to ${dest}`)

      this.board.set('#', dx, dy)
      this.board.set('.', ex, ey)
    }

    //// End of round : cycle condidered directions

    this.consider.push(this.consider.shift())

    //// Draw

    if (draw) {
      await this.board.draw2D({
        '#': { type: 'rect', color: '#fff' },
        '.': { type: 'rect', color: '#444' }
      })
    }

    return proposals.size
  }

  async run10rounds() {
    await this.board.draw2D({
      '#': { type: 'rect', color: '#fff' },
      '.': { type: 'rect', color: '#444' }
    })

    for (let i = 0; i < 10; i++) {
      await this.round(true)
      await new Promise(r => setTimeout(r, 100))
    }

    let [{min:xmin, max:xmax},{min:ymin,max:ymax}] = this.board.boundariesFor(v => v === '#')
    let spaces = 0

    for (let x = xmin; x <= xmax; x++) {
      for (let y = ymin; y  <= ymax; y++) {
        if (this.board.get(x, y) !== '#') spaces++ 
      }
    }

    return spaces
  }

  async findRoundCount() {
    await this.board.draw2D({
      '#': { type: 'rect', color: '#fff' },
      '.': { type: 'rect', color: '#444' }
    })

    for (let count=1; ; count++) {
      let moved = await this.round(count < 20 || count % 10 === 0)
      if (!moved) return count
    }
  }
}

class Day24Cave {
  blizzards = [
    { char: '<', value: 1, dx: -1, dy: 0 },
    { char: '>', value: 2, dx: 1, dy: 0 },
    { char: '^', value: 4, dx: 0, dy: -1 },
    { char: 'v', value: 8, dx: 0, dy: 1 }
  ]

  blizValueByChar = { '<': 1, '>': 2, '^': 4, 'v': 8 }

  styles = {
    '#': { type: 'rect', color: '#fff' },
    0: { type: 'rect', color: '#111' },
    'I': { type: 'rect', color: '#fd0' },
    'O': { type: 'rect', color: '#0d0' },
    'position0': { type: 'rdot', color: '#f00', layer: 1 },
    'position1': { type: 'rdot', color: '#f0f', layer: 2 },
    'position2': { type: 'rdot', color: '#fff', layer: 3 }
  }

  moves = [
    { id: 'stay', dx: 0, dy: 0 },
    { id: 'left', dx: -1, dy: 0 },
    { id: 'right', dx: 1, dy: 0 },
    { id: 'up', dx: 0, dy: -1 },
    { id: 'down', dx: 0, dy: 1 }
  ]

  encode(x, y) {
    let { xbits } = this
    if (!xbits) {
      xbits = 1

      while (Math.pow(2, xbits) < this.width + 2) {
        xbits++
      }

      this.xbits = xbits
    }

    return (y << xbits) | x 
  }

  decode(pos) {
    let { xbits } = this
    if (!xbits) {
      throw new Error('Decode before encode')
    }

    let y = pos >> xbits
    let x = (pos - (y << xbits))

    return [x, y]
  }

  constructor(lines) {
    let board = new NDimensionBoard()

    for (let i = 1; i < 16; i++) {
      let type = 'rdot'

      if (i === 1) type = 'sarrow-<'
      if (i === 2) type = 'sarrow->'
      if (i === 4) type = 'sarrow-^'
      if (i === 8) type = 'sarrow-v'

      this.styles[i] = { type, color: type === 'rdot' ? '#00f' : '#0df' }
    }

    this.width = lines[0].length - 2
    this.height = lines.length - 2

    for (let y = 0; y < lines.length; y++) {
      for (let x = 0; x < lines[y].length; x++) {
        let ch = lines[y][x]

        if (x === 1 && y === 0) {
          this.start = this.encode(x, y)
          ch = 'I'
        }

        if (x === lines[y].length - 2 && y === lines.length - 1) {
          this.end = this.encode(x, y)
          ch = 'O'
        }

        if (ch === '.') ch = 0

        board.set(this.blizValueByChar[ch] || ch, x, y)
      }
    }

    // Just for drawing scale
    board.set(0, 0, 100)

    this.board = board
  }

  async draw() {
    await this.board.draw2D(this.styles)

    let {
      boundaries: [{ min: minX, max: maxX }, { min: minY, max: maxY }]
    } = this.board
    let mapCoords = (x, y) => [x - minX, y - minY]

    viz.clearLayer(1)
    viz.clearLayer(2)
    viz.clearLayer(3)

    for (let i = 0; i < this.steps.length; i++) {
      let step = this.steps[i]
      let style = this.styles[`position${i}`]

      for (let pos of step.positions) {
        let [x, y] = this.decode(pos)
        
        viz.at(...mapCoords(x, y), style)
      }
    }

    await frame()
  }

  async step(draw = false, minDistance = -Infinity) {
    // Move blizzards
    let updates = []

    let makeUpdate = (value, x, y, dx, dy) => {
      return () => {
        // Remove source blizzard
        this.board.set(this.board.get(x, y) - value, x, y)
        if (draw) viz.at(x, y, this.styles[0])

        let dstx = x + dx
        let dsty = y + dy
        let dest = this.board.get(dstx, dsty)
        if (dest === '#') {
          // Wall
          dstx -= dx * this.width
          dsty -= dy * this.height
          dest = this.board.get(dstx, dsty)
        }
        
        // Add destination blizzard
        this.board.set(dest + value, dstx, dsty)
        if (draw) viz.at(x, y, this.styles[0])
      }
    }

    this.board.loop((value, x, y) => {
      if (typeof value === 'number' && value !== 0) {
        for (let i = 0; i < 4; i++) {
          if (value & (1 << i)) {
            let { value: v, dx, dy } = this.blizzards[i]
            updates.push(makeUpdate(v, x, y, dx, dy))
          }
        }
      }
    })

    for (let u of updates) {
      u()
    }

    for (let i = 0; i < this.steps.length; i++) {
      let step = this.steps[i]
      let { start, end, positions }  = step

      let newPositions = new Set()

      for (let pos of positions) {
        let [x, y] = this.decode(pos)


        for (let { dx, dy ,id} of this.moves) {
          //console.log({ x, y, attempt: id, there: this.board.get(x + dx, y + dy)})

          let newPos = this.encode(x + dx, y + dy)

          if ((pos === start && id === 'stay') || newPos === end || this.board.get(x + dx, y + dy) === 0) {

            if (newPos === end) {
              if (i + 1 < this.steps.length) {
                this.steps[i+1].positions.add(newPos)
              } else {
                return true
              }
            } else {
              newPositions.add(newPos)
            }
          }
        }
      }

      //console.log('Updated possible positions:', [...newPositions].map(p => this.decode(p)).map(([x,y])=>`${x},${y}`).join( ))
      step.positions = newPositions
    }


    if (draw) await this.draw()

    if (this.steps.every(s => s.positions.size ===0)) throw new Error("No more positions")
  }

  async findQuickestPath(draw = false, delay = 0) {
    this.steps = [{
      start: this.start,
      end: this.end,
      positions: new Set([this.start])
    }]


    if (draw) await this.draw()
    console.log(this.width, this.height)

    for (let i = 0; ; i++) {
      if (delay) await new Promise(r => setTimeout(r, delay))

      let finished = await this.step(draw)

      if (finished) {
        return i + 1
      }
    }
  }

  async findQuickestPath2(draw = false, delay = 0) {
    this.steps = [{
      start: this.start,
      end: this.end,
      positions: new Set([this.start])
    },{
      end: this.start,
      start: this.end,
      positions: new Set([])
    },{
      start: this.start,
      end: this.end,
      positions: new Set([])
    }]


    if (draw) await this.draw()
    console.log(this.width, this.height)

    for (let i = 0; ; i++) {
      if (delay) await new Promise(r => setTimeout(r, delay))

      let finished = await this.step(draw)

      if (finished) {
        return i + 1
      }
    }
  }
}