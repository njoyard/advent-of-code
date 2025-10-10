function lengthFor(present) {
  let [x, y, z] = present
  let minW = Math.min(...present)
  present.splice(present.indexOf(minW), 1)
  let minH = Math.min(...present)

  return 2*minW+2*minH+x*y*z
}

(async function() {
  let input = await(await fetch('https://adventofcode.com/2015/day/2/input')).text()
  let presents = input.split('\n').filter(Boolean)
    .map(line => line.split('x').map(Number))
  let length = presents.reduce((total, present) => total + lengthFor(present), 0)
  console.log('length', length)
})()