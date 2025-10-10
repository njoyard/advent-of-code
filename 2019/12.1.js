
function decodeMoons(data) {
  let names = ['Io', 'Europa', 'Ganymede', 'Callisto']
  return data.split('\n')
             .filter(Boolean)
             .map((line, index) => {
               let m = line.match(/<x=(-?\d+), y=(-?\d+), z=(-?\d+)>/)
               return {
                 name: names[index],
                 x: Number(m[1]),
                 y: Number(m[2]),
                 z: Number(m[3])
               }
             })
}

function gravity(a, b, axis) {
  if (a[axis] !== b[axis]) {
    if (a[axis] < b[axis]) {
      a[`d${axis}`]++
      b[`d${axis}`]--
    } else {
      a[`d${axis}`]--
      b[`d${axis}`]++
    }
  }
}

function applyGravity(moons) {
  for (let i = 0; i < moons.length; i++) {
    for (let j = i + 1; j < moons.length; j++) {
      let a = moons[i]
      let b = moons[j]
      for (let axis of ['x', 'y', 'z']) {
        gravity(a, b, axis)
      }
    }
  }
}

function applyVelocity(moons) {
  for (let moon of moons) {
    for (let axis of ['x', 'y', 'z']) {
      moon[axis] += moon[`d${axis}`]
    }
  }
}

function potential(moon) {
  return ['x', 'y', 'z'].reduce((total, axis) => total + Math.abs(moon[axis]), 0)
}

function kinetic(moon) {
  return ['x', 'y', 'z'].reduce((total, axis) => total + Math.abs(moon[`d${axis}`]), 0)
}

function energy(moons) {
  return moons.reduce((total, moon) => total + kinetic(moon) * potential(moon), 0)
}

function simulate(data, steps) {
  let moons = decodeMoons(data).map(({x,y,z,name}, index) => {
    return {
      index,
      name,
      x, y, z,
      dx: 0, dy: 0, dz: 0
    }
  })

  let step = 0

  while(step < steps) {
    step++
    applyGravity(moons)
    applyVelocity(moons)
  }

  return energy(moons)
}

(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/12/input')
  let input = await resp.text()
  let steps = 1000

  console.log('total energy', simulate(input, steps));
})()
