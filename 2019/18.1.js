VIZ = {
  queue: [],
  layers: [],

  init(options = {}) {
    if (!this.ctx) {
      options = Object.assign({
        size: 600,
        scale: 4,
        center: true,
        maxfps: 24,
        immediate: true
      }, options)
  
      if (!options.width) {
        options.width = options.size
      }
      if (!options.height) {
        options.height = options.size
      }
      if (options.center === true) {
        options.center = [options.width / 2, options.height / 2]
      } else if (!options.center) {
        options.center = [0, 0]
      }
  
      Object.assign(this, options)

      let canvas = document.createElement('canvas')

      canvas.setAttribute('width', this.size)
      canvas.setAttribute('height', this.size)
      canvas.setAttribute('style', 'position: absolute; top: 1px; left: 1px; z-index: 1000;')

      canvas.addEventListener('contextmenu', (e) => {
        document.body.removeChild(canvas)
        this.killed = true
        e.preventDefault()
      })

      canvas.addEventListener('click', ({ layerX, layerY }) => {
        let x = Math.floor(layerX / this.scale)
        let y = Math.floor(layerY / this.scale)

        if (this.annotations[`${x},${y}`]) {
          console.log(`Annotation at ${x},${y}`, this.annotations[`${x},${y}`])
        }
      })

      document.body.appendChild(canvas)
      this.ctx = canvas.getContext('2d')

      this.clear()
    }
  },

  enqueue(task) {
    if (this.killed) throw 'viz was killed'
      
    this.init()

    let {immediate, queue} = this
    if (immediate) {
      task();
    } else {
      queue.push(task)
    }
  },

  frame() {
    let viz = this
    let {queue, maxfps}= viz
    let framelen = 1000/maxfps
    
    let frameTasks = [...queue]
    queue.splice(0, queue.length)

    return new Promise(resolve => {
      requestAnimationFrame(() => {
        let wait = Math.max(0, framelen - (Date.now() - (viz.lastframe || 0)))

        setTimeout(() => {
          let task
          while (task = frameTasks.shift()) {
            task()
          }

          viz.lastframe = Date.now()
          resolve()
        }, wait)
      })
    })
  },

  clear() {
    this.layers = []
    this.annotations = {}

    return this.enqueue(() => {
      let {size, ctx} = this
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'black'
      ctx.fillRect(0, 0, size, size)
    })
  },

  clearLayer(layer) {
    for (let key of Object.keys(this.layers[layer] || {})) {
      let [x, y] = key.split(',').map(Number)
      this.at(x, y, { layer, type: 'clear' })
    }
  },

  at(x, y, options = {}) {
    let { layer, color, type } = Object.assign({
      layer: 0,
      color: 'white',
      type: 'rect'
    }, options)

    if (typeof color === 'number') {
      color = `hsl(${360 * color}, 100%, 50%)`
    }

    return this.enqueue(() => {
      let {scale, ctx, center: [cx, cy], layers} = this

      if (!layers[layer]) {
        layers[layer] = {}
      }

      let layerKey = `${x},${y}`

      if (type === 'clear') {
        delete layers[layer][layerKey]
        layer = 0
      } else {
        layers[layer][layerKey] = { color, type }
      }

      while (layers[layer]) {
        let item = layers[layer][layerKey]
        if (item) {
          let { color, type } = item
          
          ctx.fillStyle = color

          if (type === 'rect') {
            ctx.fillRect(cx + x*scale, cy + y*scale, scale, scale);
          } else if (type === 'circle') {
            let path = new Path2D()
            path.ellipse(cx + (x + 0.5) * scale, cy + (y + 0.5) * scale, 0.5*scale, 0.5*scale, 0, 0, 2*Math.PI)
            ctx.fill(path)
          } else if (type === 'dot') {
            ctx.fillRect(cx + (x+0.3)*scale, cy + (y+0.3)*scale, 0.4*scale, 0.4*scale)
          } else if (type.startsWith('arrow-')) {
            let dir = type.substr(6, 1)

            ctx.translate(cx + (x + 0.5) * scale, cy + (y + 0.5) * scale)

            switch(dir) {
              case 'u':
              case '^':
                ctx.rotate(Math.PI)
                break
              case 'v':
              case 'd':
                break
              case '<':
              case 'l':
                ctx.rotate(Math.PI / 2)
                break
              case '>':
              case 'r':
                ctx.rotate(-Math.PI / 2)
                break
            }
            
            let path = new Path2D()
            path.moveTo(-0.5 * scale, -0.5 * scale)
            path.lineTo(0.5 * scale, -0.5 * scale)
            path.lineTo(0, 0.5 * scale)
            path.closePath()

            ctx.fill(path)
            ctx.setTransform(1, 0, 0, 1, 0, 0);
          }
        }

        layer++
      }
    })
  },

  text(x, y, text, color = 'white', mode = 'source-over') {
    return this.enqueue(() => {
      let {size, scale, ctx, center: [cx, cy] } = this

      ctx.globalCompositeOperation = mode
      ctx.fillStyle = color
      ctx.fillText(text, cx + x*scale, cy + y*scale);
      ctx.globalCompositeOperation = 'source-over'
    })
  },

  vtext(x, y) {
    let prevText = ''
    let prevColor = ''
    let viz = this

    return {
      draw(text, color = 'white') {
        viz.text(x, y, prevText, prevColor, 'difference')
        viz.text(x, y, text, color)
        prevColor = color
        prevText = text
      }
    }
  },

  rect(x, y, w, h, color, mode = 'source-over') {
    return this.enqueue(() => {
      let {size, scale, ctx, center:[cx, cy]} = this

      ctx.globalCompositeOperation = mode
      ctx.fillStyle = color
      ctx.fillRect(cx + x*scale, cy + y*scale, w * scale, h * scale)
      ctx.globalCompositeOperation = 'source-over'
    })
  },

  invert() {
    return this.enqueue(() => {
      let {size, ctx} = this
      ctx.globalCompositeOperation = 'difference'
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, size, size)
      ctx.globalCompositeOperation = 'source-over'
    })
  },

  invertRect(x, y, w, h) {
    return this.rect(x, y, w, h, 'white', 'difference')
  },

  getPixels() {
    let {ctx, size} = this
    return ctx.getImageData(0, 0, size, size).data
  }
};


COLORS = {
  wall: "#000",
  path: "#222",
  visited: "#444",
  segment: "#ffffff40",
};

LAYERS = {
  maze: 0,
  visit: 1,
  items: 2
};

DIRECTIONS = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0]
];

DEBUG = true;

function makeSquare(start) {
  let complete = []
  let open = []

  let points = {}
  function makePoint(x, y) {
    if (!points[`${x},${y}`]) {
      points[`${x},${y}`] = new Point(x, y)
    }

    return points[`${x},${y}`]
  }

  for (let [dx, dy] of DIRECTIONS) {
    // center to center+dir
    complete.push(new Segment([
      start,
      makePoint(start.x + dx, start.y + dy)
    ]))

    // center+dir to left point
    let [ldx, ldy] = [dy, -dx]
    complete.push(new Segment([
      makePoint(start.x + dx, start.y + dy),
      makePoint(start.x + dx + ldx, start.y + dy + ldy)
    ]))

    // center+dir to right point
    let [rdx, rdy] = [-dy, dx]
    complete.push(new Segment([
      makePoint(start.x + dx, start.y + dy),
      makePoint(start.x + dx + rdx, start.y + dy + rdy)
    ]))

    // open segment at right point
    open.push(new Segment([
      makePoint(start.x + dx + rdx, start.y + dy + rdy)
    ]))
  }

  return { complete, open }
}

function dumpPath(path) {
  if (!path.length) return '{empty}'
  return '{ ' + path.map(({ reverse, segment }) => `${reverse ? '-' : '+'}${segment}`).join(' > ') + ' }'
}

Maze = class Maze {
  constructor(str) {
    let lines = str.split('\n').filter(Boolean)
    let data = []
    let keys = []
    let pos

    for (let y = 0; y < lines.length; y++) {
      for (let x = 0; x < lines[y].length; x++) {
        let char = lines[y][x]

        if (x === 0) data[y] = []
        data[y].push(char)

        if (char >= 'a' && char <= 'z') {
          keys.push(char)
        }

        if (char === '@') {
          pos = new Point(x, y)
        }
      }
    }

    keys.sort()

    this.size = [
      Math.max(...data.map(line => line.length)),
      data.length
    ]
    this.data = data
    this.keys = keys
    this.pos = pos
  }

  get({x, y}) {
    return this.data[y] && this.data[y][x]
  }

  isKey({x, y}) {
    let char = this.get({x, y})
    return char >= 'a' && char <= 'z' ? char : false
  }

  isDoor({x, y}) {
    let char = this.get({x, y})
    return char >= 'A' && char <= 'Z' ? char : false
  }

  canGoTo({x, y}) {
    let nextPoints = []

    for (let [dx, dy] of DIRECTIONS) {
      let char = this.get({x: x + dx, y: y + dy})
      if (char && char !== '#') {
        nextPoints.push(new Point(x + dx, y + dy))
      }
    }

    return {
      mustSplit: '.@'.indexOf(this.get({x, y})) === -1,
      nextPoints
    }
  }

  async draw() {
    let [sx, sy] = this.size

    for (let x = 0; x < sx; x++) {
      for (let y = 0; y < sy; y++) {
        let char = this.get({x, y})
        if ('#.@'.indexOf(char) !== -1) {
          VIZ.at(x, y, {
            layer: LAYERS.maze,
            color: char === '#' ? COLORS.wall : COLORS.path
          })
        } else {
          VIZ.at(x, y, {
            layer: LAYERS.maze,
            color: COLORS.path
          })

          let isDoor = char >= 'A' && char <= 'Z'
          let code = char.charCodeAt(0) - (isDoor ? 'A'.charCodeAt(0) : 'a'.charCodeAt(0))
          
          VIZ.at(x, y, {
            layer: LAYERS.items,
            color: code / this.keys.length,
            type: isDoor ? 'circle' : 'dot'
          })
        }
      }
    }

    await VIZ.frame()
  }

  async visit(options = {}) {
    let visited = new Set()

    async function visit(point) {
      visited.add(`${point}`)
      options.visit && await options.visit(point)
    }

    async function iter() {
      options.iter && await options.iter()
    }

    let complete
    let open
    let startingSegment = new Segment([this.pos])

    if (options.hasSquare) {
      let { complete: c, open: o } = makeSquare(this.pos)
      complete = c
      open = o
    } else {
      complete = options.complete || []
      open = options.open || [startingSegment]
    }

    for (let segment of [open, complete].flat()) {
      for (let point of segment.points) {
        await visit(point)
      }
    }

    while (open.length) {
      let newSegments = []
      for (let segment of open) {
        let point = segment.to
        let { mustSplit, nextPoints } = this.canGoTo(point)

        nextPoints = nextPoints.filter(p => !visited.has(`${p}`))
        if (nextPoints.length > 1) {
          mustSplit = true
        }

        if (nextPoints.length === 0) {
          // End of segment
          complete.push(segment)
        } else {
          if (mustSplit) {
            // Segment ends and spawns new segments
            if (segment !== startingSegment || segment.points.length > 1) complete.push(segment)

            for (let nextPoint of nextPoints) {
              newSegments.push(new Segment([point, nextPoint]))
              await visit(nextPoint)
            }
          } else {
            // Segment continues
            let [nextPoint] = nextPoints
            segment.points.push(nextPoint)
            newSegments.push(segment)
            await visit(nextPoint)
          }
        }
      }

      open = newSegments
      await iter()
    }

    return complete
  }

  async solve(options = {}) {
    await VIZ.clear()
    VIZ.scale = Math.floor(1000 / Math.max(...this.size))

    await this.draw()
    
    // Visit the maze into segments

    let segments = await this.visit({
      hasSquare: options.hasSquare,
      async visit({x, y}) {
        VIZ.at(x, y, {
          layer: LAYERS.visit,
          color: COLORS.visited
        })
      },
      async iter() {
        await VIZ.frame()
      }
    })

    // Simplify segment set

    let set = new SegmentSet(segments)
      .prune((point) => point.equals(this.pos) || this.isKey(point))
      .join((point) => point.equals(this.pos) || this.isKey(point) || this.isDoor(point))

    console.log('segments after prune and join', set.size)
    await set.draw()

    // Build a graph for the maze from segments

    let graph = set.buildGraph()
    console.log('raw graph', graph)

    // Propagate information from each node of the graph on how far away each key is
    // and which doors are in the way
    let messages = []
    for (let node in graph) {
      let data = graph[node]

      let [x, y] = node.split(',').map(Number)
      let key = this.isKey({x, y})
      let door = this.isDoor({x, y})

      VIZ.annotations[node] = data

      if (door) {
        data.door = door.toLowerCase()
      }

      if (key) {
        data.key = key

        for (let edge of graph[node].edges) {
          messages.push({
            to: edge.to,
            from: node,
            location: node,
            key,
            doors: [],
            distance: edge.len
          })
        }
      }
    }

    while(messages.length) {
      let { location, to, from, key, doors, distance } = messages.shift()
      
      let recipient = graph[to]
      if (!recipient.keys) {
        recipient.keys = {}
      }

      if (!recipient.keys[key] || recipient.keys[key].distance > distance) {
        // This key is unknown here, or closer than what was previously known
        recipient.keys[key] = {
          via: from,
          location,
          doors,
          distance
        }

        // Forward the message through other edges
        for (let edge of recipient.edges.filter(e => e.to !== from)) {
          messages.push({
            to: edge.to,
            from: to,
            location,
            key,
            doors: (recipient.door ? [recipient.door] : []).concat(doors),
            distance: distance + edge.len
          })
        }
      }
    }

    console.log('annotated graph', graph)

    // store solutions as `<current x>,<current y>:<sorted list of keys we have>` => shortest length
    let pending = {}
    let finished = {}
    pending[`${this.pos}:`] = 0

    let gotKeys = 0

    while (Object.keys(pending).length) {
      let [solution] = Object.keys(pending)
      let [position, keys] = solution.split(':')
      let length = pending[solution]
      delete pending[solution]

      // log progress
      if (gotKeys < keys.length) {
        gotKeys = keys.length
        console.log(`solving with ${gotKeys} keys`)
      }

      let node = graph[position]

      let reachableKeys = Object.keys(node.keys)
        .filter(k => keys.indexOf(k) === -1
                  && node.keys[k].doors.every(door => keys.indexOf(door) !== -1))

      for (let key of reachableKeys) {
        let newKeys = [key, ...keys].sort().join('')
        let newSolution = `${node.keys[key].location}:${newKeys}`
        let newLength = length + node.keys[key].distance

        let store
        if (newKeys.length === this.keys.length) {
          store = finished
        } else {
          store = pending
        }

        // Only store this solution if it's the best yet
        store[newSolution] = Math.min(store[newSolution] || Infinity, newLength)
      }
    }

    console.log(`found ${Object.keys(finished).length} minimal solutions`)
    let minSteps = Math.min(...Object.values(finished))
    console.log(`shortest is ${minSteps} steps`)

    if (options.steps && options.steps !== minSteps) {
      console.error('mismatching solution')
    }
  }
};

Point = class Point {
  constructor(x, y) {
    this.x = x
    this.y = y
  }

  equals(other) {
    return other.x === this.x && other.y === this.y
  }

  toString() {
    return `${this.x},${this.y}`
  }
};

Segment = class Segment {
  constructor(points) {
    this.points = points
  }

  get id() {
    return `[${this.from}->${this.to}]`
  }

  get from() {
    return this.points[0]
  }

  get to() {
    return this.points[this.points.length - 1]
  }

  get len() {
    return this.from.equals(this.to) ? 0 : this.points.length - 1
  }

  toString() {
    return this.id
  }

  reaches(point) {
    if (point.equals(this.from)) {
      return 'from'
    } else if (point.equals(this.to)) {
      return 'to'
    }
  }

  overlaps(other) {
    let commonPoints = new Set()
    for (let a of this.points) {
      for (let b of other.points) {
        if (a.equals(b)) {
          commonPoints.add(`${a}`)
        }

        if (commonPoints.size > 1) {
          return true
        }
      }
    }

    return false
  }

  connectedTo(other) {
    for (let a of ['from', 'to']) {
      for (let b of ['from', 'to']) {
        if (this[a].equals(other[b])) {
          return `${a}-${b}`
        }
      }
    }
  }

  reverse() {
    return new Segment(this.points.slice().reverse())
  }

  connect(other) {
    switch (this.connectedTo(other)) {
      case 'from-from':
        return new Segment(
          [other.points.slice(1).reverse(), this.points].flat()
        )
      case 'from-to':
        return new Segment(
          [other.points, this.points.slice(1)].flat()
        )
      case 'to-from':
        return new Segment(
          [this.points, other.points.slice(1)].flat()
        )
      case 'to-to':
        return new Segment(
          [this.points, other.points.slice().reverse().slice(1)].flat()
        )
      default:
        throw `join: disjoined segments ${this} and ${other}`
    }
  }
};

SegmentSet = class SegmentSet {
  constructor(segments) {
    this.segments = {}
    this.connections = {}
    this.junctions = new Map()
    this.ends = {}

    for (let i = 0; i < segments.length; i++) {
      let segment = segments[i]
      let sid = segment.id

      if (segment.points.length === 1) {
        continue
      }

      this.segments[sid] = segment

      for (let end of [segment.from, segment.to].map(p => p.toString())) {
        if (!this.ends[end]) {
          this.ends[end] = new Set()
        }
        this.ends[end].add(segment)
      }

      for (let j = i+1; j < segments.length; j++) {
        let other = segments[j]
        let connection = segment.connectedTo(other)
        if (connection) {
          let oid = other.id

          if (!this.connections[sid]) {
            this.connections[sid] = {}
          }
          this.connections[sid][oid] = connection

          if (!this.connections[oid]) {
            this.connections[oid] = {}
          }
          this.connections[oid][sid] = connection.split('-').reverse().join('-')

          let junction = segment[connection.split('-')[0]]
          if (!this.junctions.has(junction)) {
            this.junctions.set(junction, new Set())
          }
          let junctionSet = this.junctions.get(junction)
          junctionSet.add(segment)
          junctionSet.add(other)
        }
      }
    }
  }

  get(id) {
    return this.segments[id]
  }

  get size() {
    return Object.keys(this.segments).length
  }

  at(p) {
    return this.ends[p.toString()] || new Set()
  }

  prune(hasInterest) {
    // Kill all segments having an end with no connection and no interest
    let toKill = Object.keys(this.segments)
      .filter(id => {
        let connectedEnds = new Set(
            Object.values(this.connections[id] || {})
                  .map(dir => dir.split('-')[0])
        )
        if (connectedEnds.size === 1) {
          let [end] = connectedEnds
          let otherEnd = end === 'from' ? 'to' : 'from'

          if (!hasInterest(this.segments[id][otherEnd])) {
            return true
          }
        }

        return false
      })

    if (toKill.length === 0) {
      // Segments are all valid
      return this
    } else {
      let toKeep = Object.keys(this.segments).filter(id => toKill.indexOf(id) === -1)

      // Generate a new segment set and prune it
      return (new SegmentSet(toKeep.map(id => this.segments[id]))).prune(hasInterest)
    }
  }

  join(hasInterest) {
    // Join together segments that are only connected to each other at
    // a point without interest

    let joinable = [...this.junctions].filter(([p, s]) => s.size === 2 && !hasInterest(p))
    let replacements = new Map()

    for (let [point, [s1, s2]] of joinable) {
      // Make sure we use the last version of each segment
      if (replacements.has(s1)) {
        s1 = replacements.get(s1)
      }
      if (replacements.has(s2)) {
        s2 = replacements.get(s2)
      }

      let replacement = s1.connect(s2)
      replacements.set(s1, replacement)
      replacements.set(s2, replacement)
    }

    if (joinable.length === 0) {
      return this
    } else {
      let segments = new Set(Object.values(this.segments))
      for (let [replaced, replacement] of replacements) {
        segments.delete(replaced)
        segments.add(replacement)
      }

      return new SegmentSet([...segments])
    }
  }

  buildGraph() {
    return Object.keys(this.ends).reduce((graph, key) => {
      graph[key] = {
        edges: [...this.ends[key]].map(segment => {
          return {
            to: segment.from.toString() === key ? segment.to.toString() : segment.from.toString(),
            len: segment.len
          }
        })
      }

      return graph
    }, {})
  }

  async draw() {
    VIZ.clearLayer(LAYERS.visit)

    for (let segment of Object.values(this.segments)) {
      for (let point of segment.points) {
        VIZ.at(point.x, point.y,{
          layer: LAYERS.visit,
          color: COLORS.segment
        })
      }
      
      await VIZ.frame()
    }

    await VIZ.frame()
  }
};

async function runMaze(string, hasSquare, steps) {
  console.log('RUNNING MAZE\n', string)
  let maze = new Maze(string)
  await maze.solve({ hasSquare, debug:false, steps })

  await new Promise(resolve => setTimeout(resolve, 1000))
}

(async function() {
  let inputs = [
    {
      steps: 8,
      maze: `
#########
#b.A.@.a#
#########
`
    },
    {
      steps: 86,
      maze: `
########################
#f.D.E.e.C.b.A.@.a.B.c.#
######################.#
#d.....................#
########################
`
    },
    {
      steps: 132,
      maze: `
########################
#...............b.C.D.f#
#.######################
#.....@.a.B.c.d.A.e.F.g#
########################
`
    },
    {
      steps: 136,
      maze: `
#################
#i.G..c...e..H.p#
########.########
#j.A..b...f..D.o#
########@########
#k.E..a...g..B.n#
########.########
#l.F..d...h..C.m#
#################
`
    },
    {
      steps:81,
      maze: `
########################
#@..............ac.GI.b#
###d#e#f################
###A#B#C################
###g#h#i################
########################
`
    },
    {
      steps: null,
      maze: await (await fetch('https://adventofcode.com/2019/day/18/input')).text(),
      hasSquare: true
    }
  ]

  VIZ.init({
    scale: 8,
    size: 1000,
    maxfps: 60,
    center: false,
    immediate: false
  })

  for (let { steps, maze, hasSquare } of inputs) {
    await runMaze(maze, hasSquare, steps)
  }
})()
