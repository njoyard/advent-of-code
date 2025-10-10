
function getOrbitPath(nodes, node) {
  let path = []
  while (nodes[node]) {
    path.push(nodes[node])
    node = nodes[node]
  }
  return path
}
function getMinTransfer(map, from, to) {
  let nodes = {}
  for (let item of map) {
    let [orbitee, orbiter] = item.split(')')
    nodes[orbiter] = orbitee
  }
  let fromPath = getOrbitPath(nodes, from)
  let toPath = getOrbitPath(nodes, to)
  let [firstCommon] = fromPath.filter(node => toPath.indexOf(node) !== -1);
  if (!firstCommon) {
    throw new Error('paths are disjoint')
  }
  let fromTransfers = fromPath.indexOf(firstCommon)
  let toTransfers = toPath.indexOf(firstCommon)
  return fromTransfers + toTransfers
}
(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/6/input')
  let input = await resp.text()
  let map = input.split(/\n/g).filter(Boolean)
  console.log('transfers=', getMinTransfer(map, 'YOU', 'SAN'))
})()
