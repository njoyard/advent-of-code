let INPUT = `<x=-5, y=6, z=-11>
<x=-8, y=-4, z=-2>
<x=1, y=16, z=4>
<x=11, y=11, z=-4>
`

let START = Date.now()

function date() {
  return (Date.now() - START) / 1000
}

function decodeMoons(data) {
  return data.split('\n')
             .filter(Boolean)
             .map((line) => {
               let m = line.match(/<x=(-?\d+), y=(-?\d+), z=(-?\d+)>/)
               return {
                 x: Number(m[1]),
                 y: Number(m[2]),
                 z: Number(m[3])
               }
             })
}


function project(moons, axis) {
  return moons.map(moon => {
    return {
      pos: moon[axis],
      vel: moon[`d${axis}`] || 0
    }
  })
}

function applyGravity(moons) {
  for (let i = 0; i < moons.length; i++) {
    for (let j = i + 1; j < moons.length; j++) {
      let a = moons[i]
      let b = moons[j]

      if (a.pos !== b.pos) {
        if (a.pos < b.pos) {
          a.vel++
          b.vel--
        } else {
          a.vel--
          b.vel++
        }
      }
    }
  }
}

function applyVelocity(moons) {
  for (let moon of moons) {
    moon.pos += moon.vel
  }
}

function buildState(moons) {
  return moons.map(m => `${m.pos},${m.vel}`).join(';')
}

function getMoons(state) {
  return state.split(';').map(x => {
    let [pos, vel] = x.split(',').map(Number)
    return { pos, vel }
  })
}

function pushState(states, moons) {
  states.push(typeof moons === 'string' ? moons : buildState(moons))
}

async function iter(axis, states) {
  let moons = getMoons(states[states.length - 1])

  console.log(`${date()} find repeat on <${axis}> at step ${states.length}`)

  while(true) {
    let step = states.length

    if (step % 10 === 0) {
      await Promise.resolve()
    }

    if (step % 10000 === 0) {
      console.log(`${date()} reached ${step} on <${axis}>`)
    }

    applyGravity(moons)
    applyVelocity(moons)

    let newState = buildState(moons)
    let repeats = states.find(s => s === newState)
    pushState(states, newState);

    if (repeats) {
      return repeats
    }
  }
}

async function findRepeats(moons, axis, states) {
  let projected = project(moons, axis)
  pushState(states, projected)
  let ret = await iter(axis, states)
  console.log(`${axis} finished, ${states.length} steps run, final repeating state is ${ret}`)
  return ret
}



async function run(data) {
  let moons = decodeMoons(data)

  let states = {x:[], y: [], z: []}
  let axes = ['x', 'y', 'z']

  let firstRepeats = await Promise.all(axes.map(axis => findRepeats(moons, axis, states[axis])))

  console.log(`found first repeats:\n  ${firstRepeats.join('\n  ')}`)

  axes.forEach((axis, index) => {
    let steps = []
    let start = 0
    while(true) {
      let step = states[axis].indexOf(firstRepeats[index], start)
      if (step !== -1) {
        steps.push(step)
        start = step+1
      } else {
        break
      }
    }

    console.log(`on axis ${axis} state ${firstRepeats[index]} happens at steps ${steps.join(', ')}`)
  })

  /*
on axis x state -5,0;-8,0;1,0;11,0 happens at steps 0, 286332
on axis y state 6,0;-4,0;16,0;11,0 happens at steps 0, 161428
on axis z state -11,0;-2,0;4,0;-4,0 happens at steps 0, 108344
  */

  // todo : compute LCM of periods
}

run(INPUT)
