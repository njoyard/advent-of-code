VIZ = {
  scale: 1,
  size: 1002,
  center: false,
  interval: 0,
  queue: Promise.resolve(),

  init() {
    if (!this.ctx) {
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
    this.queue = this.queue
      .then(() => new Promise(resolve => setTimeout(resolve, this.interval)))
      .then(task)
  },

  clear() {
    this.enqueue(() => {
      let {size, ctx} = this
      ctx.globalCompositeOperation = 'source-over'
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
      let {size, scale, ctx, center} = this
      let cx = (center ? size / 2 : 0) + x * scale
      let cy = (center ? size / 2 : 0) + y * scale

      ctx.fillStyle = color
      ctx.fillRect(cx - (center ? scale / 2: 0), cy - (center ? scale / 2 : 0), scale, scale);
    })
  },

  rect(x, y, w, h, color, mode = 'source-over') {
    this.enqueue(() => {
      let {size, scale, ctx, center} = this
      let cx = (center ? size / 2 : 0) + x
      let cy = (center ? size / 2 : 0) + y

      ctx.globalCompositeOperation = mode
      ctx.fillStyle = color
      ctx.fillRect(cx, cy, w * scale, h * scale)
      ctx.globalCompositeOperation = 'source-over'
    })
  },

  invert() {
    this.enqueue(() => {
      let {size, ctx} = this
      ctx.globalCompositeOperation = 'difference'
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, size, size)
      ctx.globalCompositeOperation = 'source-over'
    })
  },

  invertRect(x, y, w, h) {
    this.rect(x, y, w, h, 'white', 'difference')
  },

  async getPixels() {
    let {queue, ctx, size} = this
    await queue
    return ctx.getImageData(0, 0, size, size).data
  }
};

(async function() {
  let input = await(await fetch('https://adventofcode.com/2015/day/6/input')).text()
  let instructions = input.split('\n').filter(Boolean)

  let xmin = Infinity
  let ymin = Infinity
  let xmax = -Infinity
  let ymax = -Infinity

  for (let line of instructions) {
    let [,,, xfrom, yfrom, xto, yto] = line.match(/(toggle|turn (on|off)) (\d+),(\d+) through (\d+),(\d+)/)
    xfrom = Number(xfrom)
    yfrom = Number(yfrom)
    xto = Number(xto)
    yto = Number(yto)

    xmin = Math.min(xmin, xfrom, xto)
    xmax = Math.max(xmax, xfrom, xto)
    ymin = Math.min(ymin, yfrom, yto)
    ymax = Math.max(ymax, yfrom, yto)
  }

  VIZ.size = Math.max(xmax-xmin+1, ymax-ymin+1)
  console.log("size", VIZ.size)
  VIZ.init()

  for (let line of instructions) {
    let [, what,, xfrom, yfrom, xto, yto] = line.match(/(toggle|turn (on|off)) (\d+),(\d+) through (\d+),(\d+)/)
    
    xfrom = Number(xfrom)
    yfrom = Number(yfrom)
    xto = Number(xto)
    yto = Number(yto)
    let w = xto-xfrom+1
    let h = yto-yfrom+1

    if (what === 'turn on') {
      VIZ.rect(xfrom-xmin, yfrom-ymin, w, h, '#010101', 'lighter')
    } else if (what === 'turn off') {
      VIZ.invert()
      VIZ.rect(xfrom-xmin, yfrom-ymin, w, h, '#010101', 'lighter')
      VIZ.invert()
    } else if (what === 'toggle') {
      VIZ.rect(xfrom-xmin, yfrom-ymin, w, h, '#020202', 'lighter')
    }
  }

  let pixels = await VIZ.getPixels()
  let brightness = 0
  for (let i = 0; i < pixels.length; i += 4) {
//    console.log(i, 'r', pixels[i], 'g', pixels[i+1], 'b', pixels[i+2], 'a',pixels[i+3])
    brightness += pixels[i]
  }
  console.log('brightness', brightness)
})()
