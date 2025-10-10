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

      let label = document.createElement('div')
      label.setAttribute('style', [
        'color: white;',
        'font-weight: bold;',
        'font-size: .6rem;',
        'text-shadow: 0 0 3px black;',
        'position: absolute;',
        'top: 1px;',
        'left: 1px;',
        'width: 100%;',
        'z-index: 1001;',
        'pointer-events: none;'
      ].join(' '))
      
      canvas.addEventListener('click', (e) => {
        document.body.removeChild(canvas)
        document.body.removeChild(label)

        this.killed = true
        e.preventDefault()
      })

      canvas.addEventListener('mousemove', ({ layerX, layerY }) => {
        let x = Math.floor(layerX / this.scale)
        let y = Math.floor(layerY / this.scale)
        let text = `[${x}, ${y}]`

        if (this.annotations[`${x},${y}`]) {
          text += ` ` + JSON.stringify(this.annotations[`${x},${y}`])
        }

        label.textContent = text
      })

      canvas.addEventListener('mouseout', () => {
        label.textContent = ''
      })

      document.body.appendChild(canvas)
      document.body.appendChild(label)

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
  wall: "#fff",
  void: "#400",
  path: "#000",
  visited: "#088",
  segment: "#ffffff40"
};

LAYERS = {
  maze: 0,
  visit: 1,
  portals: 2
};

DIRECTIONS = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0]
];

function dumpPath(path) {
  if (!path.length) return '{empty}'
  return '{ ' + path.map(({ reverse, segment }) => `${reverse ? '-' : '+'}${segment}`).join(' > ') + ' }'
}

Maze = class Maze {
  constructor(str) {
    let lines = str.split('\n').filter(Boolean)
    let data = []
    let chars = []

    for (let y = 0; y < lines.length; y++) {
      for (let x = 0; x < lines[y].length; x++) {
        let char = lines[y][x]

        if (x === 0) data[y] = []
        data[y].push(char)

        if (' #.'.indexOf(char) === -1) {
          chars.push({x, y})
        }
      }
    }

    let width = Math.max(...data.map(line => line.length))
    let height = data.length
    this.size = [width, height]

    // Find portals
    let portals = {}

    for (let {x, y} of chars) {
      let char = data[y][x]

      for (let [dx, dy] of [[0, 1], [1, 0]]) {
        let other = data[y+dy] && data[y+dy][x+dx]

        if (other && ' #.'.indexOf(other) === -1) {
          // Other char next to it
          let portal = `${char}${other}`
          let dot

          // Find the dot
          if (data[y-dy] && data[y-dy][x-dx] === '.') {
            dot = new Point(x - dx, y - dy)
          } else {
            dot = new Point(x + 2*dx, y + 2*dy)
          }

          if (!(portal in portals)) {
            portals[portal] = []
          }

          portals[portal].push(dot)
          continue
        }
      }
    }

    // Sort points of portals by distance to center
    let cx = width / 2
    let cy = width / 2

    for (let portal in portals) {
      portals[portal].sort((a, b) => {
        let da = Math.sqrt(Math.pow(a.x - cx, 2) + Math.pow(a.y - cy, 2))
        let db = Math.sqrt(Math.pow(b.x - cx, 2) + Math.pow(b.y - cy, 2))

        return da - db
      })
    }

    this.data = data
    this.portals = portals
  }

  get({x, y}) {
    return this.data[y] && this.data[y][x]
  }

  canGoTo({x, y}, level, debug) {
    let nextPoints = []

    debug && console.group('cangoto p2', x, y, level)

    for (let [dx, dy] of DIRECTIONS) {
      let char = this.get({x: x + dx, y: y + dy})
      if (char === '.') {
        debug && console.log('move', x+dx, y+dy)
        nextPoints.push({ point: new Point(x + dx, y + dy), level })
      }
    }

    for (let portal of Object.keys(this.portals).filter(portal => this.portals[portal].some(p => p.equals({x, y})))) {
      let points = this.portals[portal].filter(p => !p.equals({x, y}))
      if (points.length === 1) {
        let destinationIsInner = points[0] === this.portals[portal][0]
        let nextLevel = destinationIsInner ? level - 1 : level + 1

        if (nextLevel < 0) continue

        debug && console.log('portal', portal, points[0].x, points[0].y, 'level', nextLevel)
        nextPoints.push({ point: points[0], level: nextLevel })
      }
    }

    debug && console.groupEnd()

    return nextPoints
  }

  async draw(xoffset = 0, yoffset = 0) {
    let [sx, sy] = this.size

    for (let x = 0; x < sx; x++) {
      for (let y = 0; y < sy; y++) {
        let char = this.get({x, y})
        if ('#.'.indexOf(char) !== -1) {
          VIZ.at(x + xoffset, y + yoffset, {
            layer: LAYERS.maze,
            color: char === '#' ? COLORS.wall : COLORS.path
          })
        } else {
          VIZ.at(x + xoffset, y + yoffset, {
            layer: LAYERS.maze,
            color: COLORS.void
          })
        }
      }
    }

    /*
    let portalNames = Object.keys(this.portals).filter(k => k !== 'AA' && k !== 'ZZ')

    for (let portal of portalNames) {
      for (let point of this.portals[portal]) {
        VIZ.at(point.x, point.y, {
          layer: LAYERS.portals,
          color: Math.floor(portalNames.indexOf(portal) / 2) / (portalNames.length / 2),
          type: portalNames.indexOf(portal) % 2 ? 'arrow-^' : 'dot'
        })
      }
    }

    let [entrance] = this.portals.AA
    VIZ.at(entrance.x, entrance.y, {
      layer: LAYERS.portals,
      color: 'green',
      type: 'circle'
    })

    let [exit] = this.portals.ZZ
    VIZ.at(exit.x, exit.y, {
      layer: LAYERS.portals,
      color: 'red',
      type: 'circle'
    })
    */

    await VIZ.frame()
  }

  async visit() {
    let level = 0
    let maxLevelDrawn = -1

    let distances = {}

    // Propagate distance info from exit
    let [entrance] = this.portals.AA
    let [exit] = this.portals.ZZ
    let messages = [{
      from: {x: -1, y: -1},
      fromlevel: 0,
      to: exit,
      tolevel: 0,
      distance: 0
    }]

    let lastDrawn = 0

    let columns = 8
    let size = 1000
    function levelOffset(level) {
      let xoff = (level % columns) * size / columns
      let yoff = Math.floor(level / columns) * size / columns

      return [xoff, yoff]
    }

    let drawLevel = async(level, xoff, yoff) => {
      if (maxLevelDrawn < 0) {
        VIZ.init({
          scale: 8 / columns,
          size: size,
          maxfps: 60,
          center: false,
          immediate: false
        })
      }

      if (maxLevelDrawn < level) {
        console.log(`drawing level ${level}, max distance drawn is ${lastDrawn}`)
        maxLevelDrawn = level
        await this.draw(xoff, yoff)
      }
    }

    while (messages.length) {
      let { from, fromlevel, to, tolevel, distance } = messages.shift()

      let key = `${to}:${tolevel}`

      if (!distances[key]) {
        distances[key] = Infinity
      }

      if (distance < distances[key]) {
        distances[key] = distance

        let [xoff, yoff] = levelOffset(tolevel)
        await drawLevel(tolevel, xoff, yoff)
        VIZ.at(to.x + xoff, to.y + yoff, {
          layer: LAYERS.visit,
          color: distance / 500
        })

        if (distance > lastDrawn) {
          lastDrawn = distance
          await VIZ.frame()
        }

        for (let { point, level } of this.canGoTo(to, tolevel).filter(p => !(p.point.equals(from) && p.level === fromlevel))) {
          messages.push({
            from: to,
            fromlevel: tolevel,
            to: point,
            tolevel: level,
            distance: distance + 1
          })
        }
      }

      if (distances[`${entrance}:0`]) return distances[`${entrance}:0`]
    }
  }
};

Point = class Point {
  constructor(x, y) {
    this.x = x
    this.y = y
  }

  equals(other) {
    if (!other) debugger

    return other.x === this.x && other.y === this.y
  }

  toString() {
    return `${this.x},${this.y}`
  }
};

async function runMaze(string, expected) {
  console.log('RUNNING DONUT MAZE')
  let maze = new Maze(string)
  
  let steps = await maze.visit()
  console.log(`${steps} steps`)

  await new Promise(resolve => setTimeout(resolve, 1000))
}

(async function() {
  let inputs = [
    {
      maze: await (await fetch('https://adventofcode.com/2019/day/20/input')).text()
    }
  ]


  for (let { steps, maze } of inputs) {
    await runMaze(maze, steps)
    break
  }
})()
