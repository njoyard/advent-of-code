
function getOrbitCount(map) {
  let nodes = {}
  for (let item of map) {
    let [orbitee, orbiter] = item.split(')')
    nodes[orbiter] = orbitee
  }
  let count = 0
  for (let object in nodes) {
    while (nodes[object]) {
      count++
      object = nodes[object]
    }
  }
  return count
}
(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/6/input')
  let input = await resp.text()
  let map = input.split(/\n/g).filter(Boolean)
  console.log('orbits=', getOrbitCount(map))
})()
