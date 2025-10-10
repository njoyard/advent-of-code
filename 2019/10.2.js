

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

function vaporize(input, station) {
  let map = parseMap(input)

  let buckets = listAsteroids(map)
    // remove station from the list
    .filter(a => a.x !== station.x || a.y !== station.y)
    // add relative position to station
    .map(a => {
      let { r, theta } = position(station, a)
      return { x: a.x, y: a.y, r, theta: theta}
    })
    // sort by ascending angle, then ascending distance
    .sort((a, b) => {
      if (a.theta === b.theta) {
        return a.r - b.r
      } else {
        return a.theta - b.theta
      }
    })
    // store in buckets by angle
    .reduce((buckets, a) => {
      let bucket = buckets.find(b => b.theta === a.theta)
      if (!bucket) {
        bucket = { theta: a.theta, asteroids: [] }
        buckets.push(bucket)
      }
      bucket.asteroids.push(a)
      return buckets
    }, [])
  
  // Vaporize!
  let vaporized = 0
  let currentBucket = buckets.findIndex(b => b.theta >= Math.atan2(-1, 0))
  while (true) {
    // Switch bucket until we find one with remaining asteroids
    while (buckets[currentBucket].asteroids.length === 0) {
      currentBucket = (currentBucket + 1) % buckets.length
    }

    // Vaporize first asteroid from bucket
    let asteroid = buckets[currentBucket].asteroids.shift()
    vaporized++
    console.log(`Vaporizing asteroid #${vaporized} at ${asteroid.x}, ${asteroid.y} (@${100*asteroid.x + asteroid.y})`)
    if (vaporized === 200) {
      break
    }

    // Switch to next bucket
    currentBucket = (currentBucket + 1) % buckets.length
  }
}

(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/10/input')
  let input = await resp.text()
  let station = { x: 30, y: 34 }
  vaporize(input, station);
})()
