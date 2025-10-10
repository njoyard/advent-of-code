VIZ = {
  scale: 4,
  size: 800,
  interval: 0,
  queue: Promise.resolve(),

  init() {
    if (!this.ctx) {
      let canvas = document.createElement('canvas')
      canvas.setAttribute('width', this.size)
      canvas.setAttribute('height', this.size)
      canvas.setAttribute('style', 'position: fixed; top: 1px; left: 1px; z-index: 1000;')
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
    this.queue = this.queue.then(() => new Promise(resolve => setTimeout(resolve, this.interval))).then(task)
  },

  clear() {
    this.enqueue(() => {
      let {size, ctx} = this
      ctx.fillStyle = 'black'
      ctx.fillRect(0, 0, size, size)
    })
  },

  levelPoint(x, y, level) {
    let colors = ['blue', 'green', 'lime', 'yellow', 'orange', 'red', 'purple', 'pink']
    this.pointAt(x, y, colors[level] || 'white')
  },

  pointAt(x, y, color) {
    this.enqueue(() => {
      let {size, scale, ctx} = this
      let cx = size / 2 + x * scale
      let cy = size / 2 + y * scale

      ctx.fillStyle = color
      ctx.fillRect(cx - scale / 2, cy - scale / 2, scale, scale);
    })
  }
};

(async function() {
  let input = await(await fetch('https://adventofcode.com/2015/day/3/input')).text()
  let xs = 0
  let ys = 0
  let xr = 0
  let yr = 0
  let presents = {'0,0': 2}
  
  VIZ.levelPoint(0, 0, 1)

  let which = 0
  for (let char of [...input]) {
    switch(char) {
      case '>':
        which ? xr++ : xs++
        break
      case '<':
        which ? xr-- : xs--
        break
      case 'v':
        which ? yr++ : ys++
        break
      case '^':
        which ? yr-- : ys--
        break
      default:
        continue
    }

    let key = which ? `${xr},${yr}` : `${xs},${ys}`
    presents[key] = (presents[key] || 0) + 1
    VIZ.levelPoint(which ? xr : xs, which ? yr: ys, presents[key] - 1)

    which = 1 - which
  }

  console.log('total', Object.keys(presents).length)
})()
