function areaFor(present) {
  let [x, y, z] = present
  let minW = Math.min(...present)
  present.splice(present.indexOf(minW), 1)
  let minH = Math.min(...present)
  return 2*x*y + 2*x*z + 2*y*z + minW*minH;
}

(async function() {
  let input = await(await fetch('https://adventofcode.com/2015/day/2/input')).text()
  let presents = input.split('\n').filter(Boolean)
    .map(line => line.split('x').map(Number))
  let area = presents.reduce((total, present) => total + areaFor(present), 0)
  console.log('area', area)
})()