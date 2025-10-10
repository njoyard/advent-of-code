VIZ = {
  queue: [],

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
      canvas.addEventListener('click', function() {
        document.body.removeChild(canvas)
      })
      document.body.appendChild(canvas)
      this.ctx = canvas.getContext('2d')

      this.clear()
    }
  },

  enqueue(task) {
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
    return this.enqueue(() => {
      let {size, ctx} = this
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'black'
      ctx.fillRect(0, 0, size, size)
    })
  },

  levelPoint(x, y, level, maxLevel = 10) {
    let color = `hsl(${360 * level/maxLevel}, 100%, 50%)`
    return this.pointAt(x, y, color || 'white')
  },

  pointAt(x, y, color) {
    return this.enqueue(() => {
      let {size, scale, ctx, center: [cx, cy]} = this

      ctx.fillStyle = color
      ctx.fillRect(cx + x*scale, cy + y*scale, scale, scale);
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

NEIGHBOURS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, -1],
  [0, 1]
];

async function evolve(state, gridSize, forceOn = [], fake = false) {
  let evolved = [...state]
  let forced = []

  for(let [x, y] of forceOn) {
    forced.push(`${x},${y}`)
    state[gridSize*y+x] = '#'
  }

  for(let x = 0; x < gridSize; x++) {
    for(let y = 0; y < gridSize; y++) {
      let currentlyLit = state[gridSize*y + x] === '#'

      if (!fake) {
        let futureLit

        if (forced.indexOf(`${x},${y}`) !== -1) {
          futureLit = true
        } else {
          let neighbourCount = 0

          for (let [dx, dy] of NEIGHBOURS) {
            if (x+dx >= 0 && x+dx < gridSize && y+dy >= 0 && y+dy < gridSize) {
              if (state[gridSize*(y+dy) + x+dx] === '#') {
                neighbourCount++
              }
            }
          }

          if (currentlyLit) {
            futureLit = neighbourCount === 2 || neighbourCount === 3
          } else {
            futureLit = neighbourCount === 3
          }
        }
        
        if (futureLit !== currentlyLit) {
          VIZ.pointAt(x, y, futureLit ? 'yellow' : '#000088')
        } else {
          VIZ.pointAt(x, y, futureLit ? 'white' : 'black')
        }

        evolved[gridSize*y + x] = futureLit ? '#' : '.';
      } else {
        VIZ.pointAt(x, y, currentlyLit ? 'yellow' : '#000044')
      }
    } 
  }

  await VIZ.frame()

  return evolved
}

async function drawState(state, gridSize, forceOn) {
  await evolve(state, gridSize, forceOn, true)
}

(async function() {
  
  let input = await (await fetch('https://adventofcode.com/2015/day/18/input')).text()
  let steps = 100
  let gridSize = 100
  let forceOn = []

  //part2
  forceOn = [[0, 0], [0, gridSize-1], [gridSize-1, 0], [gridSize-1, gridSize-1]]
  
/*
  let input = `
.#.#.#
...##.
#....#
..#...
#.#..#
####..`
  let steps = 4
  let gridSize = 6
*/

  let state = [...input.replace(/[^.#]/g, '')]

  VIZ.init({
    size: 8*gridSize,
    scale: 8,
    center: [0, 0],
    immediate: false,
    maxfps: 10
  })

  let step = 0
  await drawState(state, gridSize, forceOn)

  while(step < steps) {
    console.groupCollapsed(`evolution #${step+1}`)

    state = await evolve(state, gridSize, forceOn)
    
    console.log([...state].filter(l => l === '#').length, "lights are lit")
    console.groupEnd()

    step++
  }
})()
