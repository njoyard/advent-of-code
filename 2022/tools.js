let drawTime = 0

const yamlOptions = {
  replacer(key, value) {
    if (value instanceof Set) {
      return `Set{${[...value].sort().join(', ')}}`
    }

    return value
  }
}

class AOCDay {
  times = {}
  asserts = 0
  reloadData = true

  async getInput() {
    let { day, dataType } = this

    let response = await fetch(`input/${day}`)
    let text = await response.text()
    let lines = text.split('\n')

    if (lines[lines.length - 1] === '') {
      lines.pop()
    }

    return this.parseInput(lines)
  }

  parseInput(input) {
    return input
  }

  expectEqual(a, b, msg) {
    let ja = jsyaml.dump(a, yamlOptions)
    let jb = jsyaml.dump(b, yamlOptions)

    this.asserts++

    if (ja !== jb) {
      throw new Error(
        `Assertion #${this.asserts} failed${msg ? `: ${msg}` : ''
        }, expected:\n${jb}\ngot:\n${ja}`
      )
    } else {
      this.log(`Assertion #${this.asserts} passed${msg ? `: ${msg}` : ''}`)
    }
  }

  expectThrows(fn, err, msg) {
    try {
      fn()
      this.expectEqual('No error thrown', `Throw "${err}"`, msg)
    } catch (e) {
      this.expectEqual(e.message, err, msg)
    }
  }

  log(msg) {
    if (this._log) {
      if (typeof msg !== 'string') {
        msg = jsyaml.dump(msg, yamlOptions)
      }

      this._log(msg)
    }
  }

  time(id) {
    let { times } = this
    let now = performance.now()

    if (id in times) {
      let timings = times[id]
      let [start, ...prev] = timings
      let prevTime = prev.pop() || 0

      timings.push(now - (start + prevTime))
    } else {
      times[id] = [now]
    }
  }

  async part1(input) {
    throw new Error('Not implemented')
  }

  async part2(input) {
    throw new Error('Not implemented')
  }

  async run(p1logger, p1report, p2logger, p2report) {
    let input = await this.getInput()
    let part1, part2

    this._log = p1logger
    this.times = {}
    this.asserts = 0
    drawTime = 0

    try {
      let start = performance.now()
      part1 = { result: await this.part1(input) }
      part1.time = performance.now() - start
    } catch (e) {
      part1 = { error: e }
    }

    if (drawTime > 0) {
      this.times['draw'] = [0, drawTime]
      this.times['compute'] = [0, part1.time - drawTime]
    }
    p1report(part1, this.times)

    this._log = p2logger
    this.times = {}
    this.asserts = 0
    drawTime = 0

    if (this.reloadData) {
      input = await this.getInput()
    }

    try {
      let start = performance.now()
      part2 = { result: await this.part2(input) }
      part2.time = performance.now() - start
    } catch (e) {
      part2 = { error: e }
    }

    if (drawTime > 0) {
      this.times['draw'] = [0, drawTime]
      this.times['compute'] = [0, part2.time - drawTime]
    }
    p2report(part2, this.times)

    this._log = null
  }
}

class NDimensionBoard {
  data = {}
  boundaries = []
  neighbourDeltas = []
  adjNeighboursDeltas = []
  updated = []

  _updateBoundaries(coords) {
    let { boundaries, neighbourDeltas, adjNeighboursDeltas } = this

    for (let i = 0; i < coords.length; i++) {
      if (!boundaries[i]) {
        boundaries[i] = { min: Infinity, max: -Infinity }
      }

      boundaries[i].min = Math.min(boundaries[i].min, coords[i])
      boundaries[i].max = Math.max(boundaries[i].max, coords[i])
    }

    if (neighbourDeltas.length === 0) {
      let rec = (deltas, numCoords) => {
        if (numCoords > 0) {
          for (let delta of [-1, 0, 1]) {
            rec([...deltas, delta], numCoords - 1)
          }
        } else {
          if (deltas.some((d) => d !== 0)) {
            neighbourDeltas.push(deltas)
          }
        }
      }

      rec([], coords.length)
    }

    if (adjNeighboursDeltas.length === 0) {
      let rec = (deltas, numCoords) => {
        if (numCoords > 0) {
          for (let delta of [-1, 0, 1]) {
            rec([...deltas, delta], numCoords - 1)
          }
        } else {
          if (deltas.filter((d) => d !== 0).length === 1) {
            adjNeighboursDeltas.push(deltas)
          }
        }
      }

      rec([], coords.length)
    }
  }

  set(value, ...coords) {
    let index = cantors(...coords)
    if (isNaN(index)) debugger
    this.data[index] = value
    this.updated.push(coords)
    this._updateBoundaries(coords)
  }

  get(...coords) {
    let index = cantors(...coords)
    return this.data[index]
  }

  // All neighbours including diagonal (any number of coords change by +1/-1)
  neighbours(...coords) {
    let values = []
    let { neighbourDeltas } = this

    for (let deltas of neighbourDeltas) {
      let value = this.get(...coords.map((c, i) => c + deltas[i]))
      if (value !== undefined) {
        values.push(value)
      }
    }

    return values
  }

  // Adjacent neighbours (only one coord changes by +1/-1)
  adjNeighbours(...coords) {
    let values = []
    let { adjNeighboursDeltas } = this

    for (let deltas of adjNeighboursDeltas) {
      let value = this.get(...coords.map((c, i) => c + deltas[i]))
      if (value !== undefined) {
        values.push(value)
      }
    }

    return values
  }

  neighbourCoords(...coords) {
    let ancoords = []
    let { neighbourDeltas } = this

    for (let deltas of neighbourDeltas) {
      let ncoords = coords.map((c, i) => c + deltas[i])
      let value = this.get(...ncoords)
      if (value !== undefined) {
        ancoords.push(ncoords)
      }
    }

    return ancoords
  }

  adjNeighbourCoords(...coords) {
    let ancoords = []
    let { adjNeighboursDeltas } = this

    for (let deltas of adjNeighboursDeltas) {
      let ncoords = coords.map((c, i) => c + deltas[i])
      let value = this.get(...ncoords)
      if (value !== undefined) {
        ancoords.push(ncoords)
      }
    }

    return ancoords
  }

  // Returns the first value that matches predicate on a ray starting at
  // (and excluding) coords, moving by deltas each step. Returns undefined
  // when the ray finds an empty cell.
  raycast(...args /* ...coords, ...deltas, predicate */) {
    let predicate = args.pop()
    let count = args.length / 2
    let coords = args.slice(0, count)
    let deltas = args.slice(count)
    let value

    do {
      coords = coords.map((c, i) => c + deltas[i])
      value = this.get(...coords)
    } while (value !== undefined && !predicate(value))

    return value
  }

  count(predicate) {
    let count = 0

    this.loop((value) => {
      if (predicate(value)) {
        count++
      }
    })

    return count
  }

  // Return the boundaries of points matching predicate
  boundariesFor(predicate) {
    let boundaries = []

    this.loop((value, ...coords) => {
      if (!predicate(value)) return
      
      for (let i = 0; i < coords.length; i++) {
        if (!boundaries[i]) {
          boundaries[i] = { min: Infinity, max: -Infinity }
        }

        boundaries[i].min = Math.min(boundaries[i].min, coords[i])
        boundaries[i].max = Math.max(boundaries[i].max, coords[i])
      }
    })

    return boundaries
  }

  // Calls callback with (value, ...coords) for each data point
  // If grow is > 0 then callback gets called outside boundaries as well
  loop(callback, grow = 0, onlyUpdated = false) {
    if (onlyUpdated) {
      for (let coords of this.updated) {
        callback(this.get(...coords), ...coords)
      }

      return
    }

    let { boundaries } = this

    let rec = (coords, boundaries) => {
      if (boundaries.length) {
        let [{ min, max }] = boundaries

        for (let x = min - grow; x <= max + grow; x++) {
          rec([...coords, x], boundaries.slice(1))
        }
      } else {
        callback(this.get(...coords), ...coords)
      }
    }

    rec([], boundaries)
  }

  // Runs one step of cellular automation, the update function receives
  // (currentValue, [...neighbourValues]) and returns the new value or
  // undefined to not do any updates
  //
  // Returns the number of updates
  cellularNeighbours(update, grow = 0) {
    let updates = []

    this.loop((value, ...coords) => {
      let newValue = update(this.get(...coords), this.neighbours(...coords))

      if (newValue !== undefined) {
        updates.push(() => this.set(newValue, ...coords))
      }
    }, grow)

    for (let u of updates) {
      u()
    }

    return updates.length
  }

  // Runs one step of cellular automation, the update function receives
  // (currentValue, [...rays]) and returns the new value of undefined to
  // not do any updates. The predicate function is passed to raycast.
  //
  // Returns the number of updates
  cellularRaycast(update, directions, raycastPredicate) {
    let updates = []

    this.loop((value, ...coords) => {
      let newValue = update(
        this.get(...coords),
        directions.map((dir) =>
          this.raycast(...coords, ...dir, raycastPredicate)
        )
      )

      if (newValue !== undefined) {
        updates.push(() => this.set(newValue, ...coords))
      }
    })

    for (let u of updates) {
      u()
    }

    return updates.length
  }

  async draw(mapCoords, styles, delay = 0, shouldSetGrid = true, onlyUpdated = false) {
    let start = performance.now()

    await (delay ? pause(delay) : frame())

    if (shouldSetGrid) {
      let { boundaries } = this
      let boundariesJSON = JSON.stringify(boundaries)

      if (this.hasSetGrid !== boundariesJSON) {
        let mins = boundaries.map((b) => b.min)
        let maxes = boundaries.map((b) => b.max)

        let minX = Infinity
        let minY = Infinity
        let maxX = -Infinity
        let maxY = -Infinity

        for (let coords of [mins, maxes]) {
          let [x, y] = mapCoords(...coords)
          minX = Math.min(minX, x)
          minY = Math.min(minY, y)
          maxX = Math.max(maxX, x)
          maxY = Math.max(maxY, y)
        }

        viz.setGrid(maxX - minX + 1, maxY - minY + 1, this.gar || 1)
        this.hasSetGrid = boundariesJSON
      }
    }

    this.loop((value, ...coords) => {
      let style = styles[value]
      if (style) {
        viz.at(...mapCoords(...coords), style)
      }
    }, 0, onlyUpdated)

    if (onlyUpdated) {
      this.updated = []
    }

    let time = performance.now() - start
    drawTime += time
  }

  async draw2D(styles, delay = 0, onlyUpdated = false) {
    if (this.boundaries.length !== 2) {
      throw new Error(
        `Cannot use draw2D on a ${this.boundaries.length}-dimension board`
      )
    }

    let {
      boundaries: [{ min: minX, max: maxX }, { min: minY, max: maxY }]
    } = this

    await this.draw((x, y) => [x - minX, y - minY], styles, delay, true, onlyUpdated)
  }

  copy() {
    let copy = new NDimensionBoard()
    this.loop((value, ...coords) => copy.set(value, ...coords))
    return copy
  }
}

function intersect(...sets) {
  if (sets.length === 1) {
    return sets[0]
  } else if (sets.length === 2) {
    let [a, b] = sets

    let i = new Set()

    for (let ai of a) {
      if (b.has(ai)) {
        i.add(ai)
      }
    }

    return i
  } else {
    let [a, b, ...rest] = sets
    return intersect(intersect(a, b), ...rest)
  }
}

function union(...sets) {
  return new Set(sets.map((s) => [...s]).flat())
}

function diff(a, b) {
  let diff = new Set([...a])

  for (let x of [...b]) {
    diff.delete(x)
  }

  return diff
}

function exclude(a, b) {
  return diff(union(a, b), intersect(a, b))
}

function sfc32(a, b, c, d) {
  return function () {
    a >>>= 0
    b >>>= 0
    c >>>= 0
    d >>>= 0
    let t = (a + b) | 0
    a = b ^ (b >>> 9)
    b = (c + (c << 3)) | 0
    c = (c << 21) | (c >>> 11)
    d = (d + 1) | 0
    t = (t + d) | 0
    c = (c + t) | 0
    return (t >>> 0) / 4294967296
  }
}

function rng(seed) {
  let rand = sfc32(0x9e3779b9, 0x243f6a88, 0xb7e15162, seed)
  for (let i = 0; i < 20; i++) rand()
  return rand
}

function pause(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function frame() {
  return new Promise((resolve) => requestAnimationFrame(resolve))
}

function exteuclid(a, b) {
  let [r, u, v, rp, up, vp] = [a, 1, 0, b, 0, 1]

  while (rp !== 0) {
    let q = Math.floor(r / rp)
      ;[r, u, v, rp, up, vp] = [rp, up, vp, r - q * rp, u - q * up, v - q * vp]
  }

  return [u, v]
}

// Recursive (n-dimension) cantor pairing for natural integers
function cantor(a, b, ...rest) {
  if (rest.length === 0) {
    return ((a + b) * (a + b + 1)) / 2 + b
  } else {
    return cantor(cantor(a, b), ...rest)
  }
}

// Recursive (n-dimension) cantor pairing for signed integers
function cantors(...numbers) {
  return cantor(...numbers.map((n) => (n >= 0 ? 2 * n : -2 * n - 1)))
}

function gradientStyles(from, to, saturation = 0, hue = 0) {
  let inc = 1 / Math.abs(to - from)
  let dir = Math.sign(to - from)
  let styles = {}
  let value = 0

  for (let i = from; i !== to + dir; i += dir) {
    let pct = 100 * value
    styles[i] = { type: 'rect', color: `hsl(${hue}, ${saturation}%, ${pct}%)` }
    value += inc
  }

  return styles
}

// A* pathfinding
//
// start, goal: start/goal points
// neighbours(a): returns list of neighbours for a
// distance(a, b): returns distance from a to b
// heuristic(a): returns heuristic for a; defaults to distance to goal
//
// returns [start, ..., goal] or null
function astar(start, goal, neighbours, distance, heuristic) {
  if (!heuristic) {
    heuristic = (a) => distance(a, goal)
  }

  let buildPath = (point) => {
    let path = [point]

    while (preds[point]) {
      point = preds[point]
      path.unshift(point)
    }

    return path
  }

  class DefaultMap {
    constructor(defaultValue, init = {}) {
      this.defaultValue = defaultValue
      this.map = init
    }

    get(key) {
      if (key in this.map) {
        return this.map[key]
      }

      return this.defaultValue
    }

    set(key, value) {
      this.map[key] = value
    }
  }

  let open = new Set([start])
  let preds = {}
  let costs = new DefaultMap(Infinity, { [start]: 0 })
  let guesses = new DefaultMap(Infinity, { [start]: heuristic(start) })

  function pickLowestGuess(points) {
    let minGuess = Infinity
    let minPoint

    for (let point of points) {
      if (guesses.get(point) < minGuess) {
        minPoint = point
        minGuess = guesses[point]
      }
    }

    return minPoint
  }

  while (open.size) {
    // Pick best open point
    let current = pickLowestGuess(open)
    if (current === goal) {
      // Best path found
      return buildPath(current)
    }

    open.delete(current)

    let neigbourPoints = neighbours(current)

    for (let neighbour of neigbourPoints) {
      let tcost = costs.get(current) + distance(current, neighbour)

      if (tcost < (costs.get(neighbour))) {
        // Lower cost to neighbour
        preds[neighbour] = current
        costs.set(neighbour, tcost)
        guesses.set(neighbour, tcost + heuristic(neighbour))
        open.add(neighbour)
      }
    }
  }

  return null
}

function permutations(items) {
  var length = items.length,
    result = [items.slice()],
    c = new Array(length).fill(0),
    i = 1, k, p

  while (i < length) {
    if (c[i] < i) {
      k = i % 2 && c[i]
      p = items[i]
      items[i] = items[k]
      items[k] = p
      ++c[i]
      i = 1
      result.push(items.slice())
    } else {
      c[i] = 0
      ++i
    }
  }
  return result
}

function combinations(items, length) {
  if (length === 0) return [[]]
  if (items.length === 0) return []

  let combs = []
  let rest = items.slice(1)

  let subs = combinations(rest, length - 1)
  for (let sub of subs) {
    combs.push([items[0]].concat(sub))
  }

  combs = combs.concat(combinations(rest, length))

  return combs
}

function gcd(...numbers) {
  if (numbers.length === 1) return numbers[0]
  return numbers.reduce((a, b) => b === 0 ? a : gcd(b, a % b))
}

function gcdn(...numbers) { // BigInt version
  if (numbers.length === 1) return numbers[0]
  return numbers.reduce((a, b) => b === 0n ? a : gcdn(b, a % b))
}
