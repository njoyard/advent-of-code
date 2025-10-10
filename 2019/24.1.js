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


(async function() {
  let input = await (await fetch('https://adventofcode.com/2019/day/24/input')).text()
  input = `
....#
#..#.
#..##
..#..
#....
`
  let size = 5n
  let data = [...input.split('\n').filter(Boolean).join('')].map(c => c === '#' ? 1n : 0n).reduce((value, digit, index) => value | (digit << (size * size - 1n - BigInt(index))), 0n)

  VIZ.init({
    scale: 100,
    size: 500,
    immediate: false,
    center: false
  })

  let COLORS = {
    alive: '#fff',
    dead: '#000',
    born: '#0f0',
    dying: '#f00'
  }

  function get(data, index) {
    if (index < 0n || index >= size * size) return 0n
    return (data & (1n << (size * size - 1n - index))) !== 0n ? 1n : 0n
  }

  for (let x = 0n; x < size; x++) {
    for (let y = 0n; y < size; y++) {
      VIZ.at(Number(x), Number(y), {
        color: get(data, y * size + x) ? COLORS.alive : COLORS.dead
      })
    }
  }

  await VIZ.frame()

  function evolve(data) {
    let newData = 0n

    for (let i = 0n; i < size * size; i++) {
      let count = get(data, i + 1n) + get(data, i - 1n) + get(data, i + size) + get(data, i - size)
      let alive = get(data, i)

      // A bug dies (becoming an empty space) unless there is exactly one bug adjacent to it.
      // An empty space becomes infested with a bug if exactly one or two bugs are adjacent to it.

      let newState
      if (alive) {
        newState = count === 1n ? 1n : 0n
      } else {
        newState = (count === 1n || count === 2n) ? 1n : 0n
      }

      if (alive !== newState) {
        VIZ.at(Number(i % size), Number(i / size), {
          color: newState === 0n ? COLORS.dying : COLORS.born
        })
      } else {
        VIZ.at(Number(i % size), Number(i / size), {
          color: newState === 0n ? COLORS.dead : COLORS.alive
        })
      }

      newData = newData | (newState << (size * size - 1n - i))
    }
    return newData
  }

  let history = [data]

  while(true) {
    data = evolve(data)
    if (history.indexOf(data) !== -1) {
      console.warn('rEPEATING', data)
      if (data !== 0n) throw 'stop'
    }
    history.push(data)
    await VIZ.frame()
  }
})()