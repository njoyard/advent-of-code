VIZ = {
  scale: 4,
  size: 600,
  center: true,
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
    if (this.interval < 0) {
      task()
    } else {
      this.queue = this.queue
        .then(() => new Promise(resolve => setTimeout(resolve, this.interval)))
        .then(task)

      return this.queue
    }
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
      let {size, scale, ctx, center} = this
      let cx = (center ? size / 2 : 0) + x * scale
      let cy = (center ? size / 2 : 0) + y * scale

      ctx.fillStyle = color
      ctx.fillRect(cx - (center ? scale / 2: 0), cy - (center ? scale / 2 : 0), scale, scale);
    })
  },

  text(x, y, text, color = 'white') {
    return this.enqueue(() => {
      let {size, scale, ctx, center} = this
      let cx = (center ? size / 2 : 0) + x * scale
      let cy = (center ? size / 2 : 0) + y * scale

      ctx.fillStyle = color
      ctx.fillText(text, cx, cy);
    })
  },

  rect(x, y, w, h, color, mode = 'source-over') {
    return this.enqueue(() => {
      let {size, scale, ctx, center} = this
      let cx = (center ? size / 2 : 0) + x * scale
      let cy = (center ? size / 2 : 0) + y * scale

      ctx.globalCompositeOperation = mode
      ctx.fillStyle = color
      ctx.fillRect(cx, cy, w * scale, h * scale)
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

  async getPixels() {
    let {queue, ctx, size} = this
    await queue
    return ctx.getImageData(0, 0, size, size).data
  }
};

(async function() {
  let input = await (await fetch('https://adventofcode.com/2015/day/14/input')).text()

  let reindeers = input.split('\n').filter(Boolean).reduce((rds, line) => {
    let [, name, speed, flytime, resttime] = line.match(/(.*) can fly (\d+) km\/s for (\d+) seconds, but then must rest for (\d+) seconds\./)
    rds[name] = {
      speed, flytime, resttime, flying: true, totalflytime: 0, totalresttime: 0, score: 0, distance: 0
    }
    return rds
  }, {})

  let runtime = 2503

  VIZ.center = false
  VIZ.size = 900
  VIZ.scale = 2

  Object.keys(reindeers).forEach((name, index) => {
    reindeers[name].vizY = 12*index + 6
    reindeers[name].index = index
    VIZ.text(0, reindeers[name].vizY, name)
    VIZ.levelPoint(30, reindeers[name].vizY, index)
  })

  for (let time = 1; time <= 2503; time++) {
    for (let [name, data] of Object.entries(reindeers)) {
      if (data.flying) {
        data.totalflytime++
        data.distance = data.totalflytime * data.speed

        VIZ.levelPoint(30 + data.distance * 800 / (3000 * 2), data.vizY, data.index)
        VIZ.rect(0, data.vizY, 30, 6, 'black')
        VIZ.text(0, data.vizY+6, data.score)

        if (data.totalflytime % data.flytime === 0) {
          data.flying = false

          VIZ.rect(0, data.vizY-6, 30, 6, 'black')
          VIZ.text(0, data.vizY, name, 'blue')
        }
      } else {
        data.totalresttime++

        if (data.totalresttime % data.resttime === 0) {
          data.flying = true

          VIZ.rect(0, data.vizY-6, 30, 6, 'black')
          VIZ.text(0, data.vizY, name, 'white')
        }
      }
    }

    let leaderBoard = Object.keys(reindeers).sort((a, b) => reindeers[b].distance - reindeers[a].distance)
    let leaderDistance = reindeers[leaderBoard[0]].distance

    Object.keys(reindeers).filter(name => reindeers[name].distance === leaderDistance).forEach(name => reindeers[name].score++)
  }

  for (let [name, data] of Object.entries(reindeers)) {
    console.log(`${name} has flought for ${data.distance} km and has ${data.score} points`)
  }
})()
