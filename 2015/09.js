function best(places, distances, path, sort) {
  let unvisited = new Set([...places])
  for (let place of path) {
    unvisited.delete(place)
  }

  if (unvisited.size === 1) {
    let total = 0
    path = path.concat([...unvisited])
    for (let i = 0; i < path.length - 1; i++) {
      total += distances[`${path[i]}-${path[i+1]}`]
    }
    return { len: total, path: path.join(' -> ') }
  } else {
    let [bestPath] = [...unvisited].map(place => best(places, distances, [].concat(path, [place]), sort)).sort(sort)
    return bestPath
  }
}


(async function() {
  let input = await(await fetch('https://adventofcode.com/2015/day/9/input')).text()

  let places = new Set()
  let distances = {}
  
  input.split('\n').filter(Boolean).forEach((line) => {
    let [, src, dst, len] = line.match(/^(.*) to (.*) = (.*)$/)
    places.add(src)
    places.add(dst)
    distances[`${src}-${dst}`] = distances[`${dst}-${src}`] = Number(len)
  })

  let start = Date.now()
  console.log(best(places, distances, [], (a, b) => a.len - b.len))
  console.log("time=", Date.now() - start)

  // part 2
  start = Date.now()
  console.log(best(places, distances, [], (a, b) => b.len - a.len))
  console.log("time=", Date.now() - start)
})()