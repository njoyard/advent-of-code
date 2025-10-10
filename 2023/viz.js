class Viz {
  layers = []
  annotations = []

  margin = 32 * (devicePixelRatio || 1)

  t = {
    black: '#000008',
    yellow: '#dd8',
    blue: '#48d',
    lblue: '#6af',
    white: '#ddd',
    gray: '#888',
    dgray: '#444',
    red: '#d44',
    dyellow: '#774'
  }

  constructor() {
    this.canvas = document.querySelector('canvas')
    this.ctx = this.canvas.getContext('2d')

    let ac = document.querySelector('#annotation')

    this.setGrid(1, 1)

    document.addEventListener('mousemove', ({ clientX: x, clientY: y }) => {
      let { annotations, gox, goy, gp, gw, gh } = this

      let fx = Math.floor((x - gox) / gp)
      let fy = Math.floor((y - goy) / gp)

      if (fx >= 0 && fx < gw && fy >= 0 && fy < gh) {
        let annotation = annotations[fx + gw * fy] || []
        ac.textContent = [`${fx},${fy}`, ...annotation].join('\n')
        ac.style.display = 'block'
      } else {
        ac.style.display = 'none'
      }
    })
  }

  resize() {
    let { canvas } = this
    let dpr = devicePixelRatio || 1

    this.w = canvas.width = canvas.clientWidth * dpr
    this.h = canvas.height = canvas.clientHeight * dpr

    let { h, w, gh, gw, gar, margin } = this

    this.gp = (h - 2 * margin) / gh
    this.gox = w - (margin + gw * this.gp * gar)
    this.goy = margin
  }

  setGrid(gw, gh, gar = 1) {
    this.gw = gw
    this.gh = gh
    this.gar = gar

    this.clear()
  }

  clear() {
    this.layers = []
    this.annotations = []

    this.resize()
    this.refresh()
  }

  starField() {
    let { ctx, w, h } = this
    let stars = (w * h) / 2000

    let random = rng(YEAR)
    let rrandom = (f, t) => f + random() * (t - f)

    ctx.fillStyle = '#000008'
    ctx.fillRect(0, 0, w, h)

    for (let i = 0; i < stars; i++) {
      ctx.fillStyle = `hsl(${rrandom(0, 360)}, ${rrandom(0, 15)}%, ${rrandom(
        0,
        75
      )}%)`

      let path = new Path2D()
      path.ellipse(
        rrandom(0, w),
        rrandom(0, h),
        rrandom(0, 1.5),
        rrandom(0, 1.5),
        0,
        0,
        2 * Math.PI
      )
      ctx.fill(path)
    }
  }

  refresh() {
    let { layers } = this

    // Draw bg starfield
    this.starField()

    // Draw features layer after layer
    for (let layer of layers) {
      if (!layer) continue

      for (let f of layer) {
        if (f) {
          let { x, y, feature } = f
          this.drawFeature(x, y, feature)
        }
      }
    }
  }

  drawFeature(x, y, feature) {
    let { ctx, gox, goy, gp, gar } = this

    let { type, color } = Object.assign(
      { type: 'rect', color: 'white' },
      feature
    )

    ctx.fillStyle = color
    ctx.strokeStyle = color
    ctx.lineWidth = gp / 8

    if (type.startsWith('arrow-')) {
      let dir = type.substr(6, 1)

      ctx.translate(gox + (x + 0.5) * gp * gar, goy + (y + 0.5) * gp)

      switch (dir) {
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
      path.moveTo(-0.5 * gp * gar, -0.5 * gp)
      path.lineTo(0.5 * gp * gar, -0.5 * gp)
      path.lineTo(0, 0.5 * gp)
      path.closePath()

      ctx.fill(path)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
    } else if (type.startsWith('line-')) {
      let dir = type.substr(5, 1)
      ctx.translate(gox + (x + 0.5) * gp * gar, goy + (y + 0.5) * gp)

      switch (dir) {
        case 'v':
        case '|':
          ctx.rotate(Math.PI / 2)
          break
        case 'h':
        case '-':
          break;
        case '\\':
        case 'd':
          ctx.rotate(Math.PI / 4)
          break
        case '/':
        case 'u':
          ctx.rotate(-Math.PI / 4)
          break
      }

      let path = new Path2D()

      path.moveTo(-0.5 * gp * gar, 0)
      path.lineTo(0.5 * gp * gar, 0)

      ctx.stroke(path)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
    } else if (type === 'hex') {
      let a = 0

      let rx = (2 * Math.sqrt(3)) / 3
      let ry = 2 / 3

      ctx.translate(gox + (x + 0.5) * gp * gar, goy + (y + 0.5) * gp)

      let path = new Path2D()

      for (let i = 0; i < 6; i++) {
        a += Math.PI / 3

        if (i === 0) {
          path.moveTo(rx * Math.sin(a) * gp * gar, ry * Math.cos(a) * gp)
        } else {
          path.lineTo(rx * Math.sin(a) * gp * gar, ry * Math.cos(a) * gp)
        }
      }

      path.closePath()
      ctx.fill(path)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
    } else if (type === 'rdot') {
      let m = gp / 4
      ctx.fillRect(
        gox + x * gp * gar + m,
        goy + y * gp + m,
        gp * gar - 2 * m,
        gp - 2 * m
      )
    } else {
      ctx.fillRect(gox + x * gp * gar, goy + y * gp, gp * gar, gp)
    }
  }

  at(x, y, feature) {
    let { layers, gw } = this

    let layerNum = feature.layer || 0

    if (!layers[layerNum]) {
      layers[layerNum] = []
    }

    let layer = layers[layerNum]
    let featureIndex = x + gw * y

    layer[featureIndex] = { x, y, feature }

    // Draw all features at those coords for this layer and above
    for (let i = layerNum; i < layers.length; i++) {
      if (layers[i]) {
        let f = layers[i][featureIndex]
        if (f) {
          this.drawFeature(f.x, f.y, f.feature)
        }
      }
    }
  }

  annotate(x, y, message, replace = false) {
    let { annotations, gw } = this
    let featureIndex = x + gw * y

    if (!annotations[featureIndex] || replace) {
      annotations[featureIndex] = []
    }

    annotations[featureIndex].push(message)
  }
}

const viz = new Viz()

window.addEventListener('resize', () => {
  viz.resize()
  viz.refresh()
})
