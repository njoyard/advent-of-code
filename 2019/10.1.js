
function parseMap(input) {
  return input.split('\n')
              .filter(Boolean)
              .map((row, y) => row.split('')
                                  .map((data, x) => {
                                    return { x, y, hasAsteroid: data === '#' }
                                  }))
}

function listAsteroids(map) {
  let asteroids = []
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      if (map[y][x].hasAsteroid) {
        asteroids.push({x, y})
      }
    }
  }
  return asteroids
}

function position(source, target) {
  let dx = target.x - source.x
  let dy = target.y - source.y

  return {
    theta: Math.atan2(dy, dx),
    r: Math.sqrt(dx*dx + dy*dy)
  }
}

function getBestStationDetectCount(input) {
  let map = parseMap(input)
  let asteroids = listAsteroids(map)

  let maxVisible = -Infinity
  let maxStation = null
  
  for (let station of asteroids) {
    let others = asteroids.slice()
    // Filter out station
    others.splice(others.indexOf(station), 1)

    // Add relative position and sort by distance
    others = others.map(other => {
      let {r, theta} = position(station, other)
      return { x: other.x, y: other.y, r, theta }
    }).sort((a, b) => a.r - b.r)

    // Closest is always visible
    let [closest, ...toTest] = others
    let visible = [closest]

    // For each remaining asteroid to test, check if any visible asteroid is
    // obstructing it (they arse still sorted by distance)
    while (toTest.length) {
      let target = toTest.shift();
      let obstructed = false

      for (let mayObstruct of visible) {
        if (target.theta === mayObstruct.theta) {
          obstructed = true
          break
        }
      }

      if (!obstructed) {
        visible.push(target)
      }
    }

    if (visible.length > maxVisible) {
      maxVisible = visible.length
      maxStation = station
    }
  }

  return `${maxVisible} with station at { x: ${maxStation.x}, y: ${maxStation.y} }`;
}

(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/10/input')
  let input = await resp.text()
 
  console.log(`best count = ${getBestStationDetectCount(input)}`)
})()
 