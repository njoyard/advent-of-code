function combSize(comb) {
  return comb.reduce((total, { size, count }) => total + size * count, 0)
}

function combinationsMulti(sizes, target) {
  let combs = [[]]
  let complete = []

  for (let size of [...new Set(sizes)].sort()) {
    let newCombs = []

    console.log(`trying size ${size}, we have ${combs.length} incomplete, ${complete.length} complete`)

    for (let comb of combs) {
      let remaining = target - combSize(comb)

      newCombs.push(comb) // 0 times
      for (let count = 1; count <= remaining / size; count++) {
        newCombs.push([{size, count}].concat(comb))
      }
    }

    combs = []
    newCombs.forEach(c => {
      if (combSize(c) === target) {
        complete.push(c)
      } else {
        combs.push(c)
      }
    })
  }

  return complete
}

function combinations(sizes, target) {
  let combs = [[]]

  sizes.sort().forEach((size, index) => {
    let newCombs =  []

    for (let comb of combs) {
      let remaining = target - combSize(comb)
      newCombs.push(comb) // without this size

      if (remaining >= size) {
        newCombs.push([{size, index, count:1}].concat(comb)) // with this size
      }
    }

    combs = newCombs
  })

  return combs.filter(c => combSize(c) === target)
}

(async function() {
  let input = await (await fetch('https://adventofcode.com/2015/day/17/input')).text()
  let sizes = input.split('\n').filter(Boolean).map(Number)
  console.log("sizes", sizes)
  
  let combs = combinations(sizes, 150)
  console.log("combinations for 150: ", combs.length)

  // part 2
  let minLen = Math.min(...combs.map(c => c.length))
  let minimalCombs = combs.filter(c => c.length === minLen).map(c => c.map(i => i.index).sort().join(','))
  let unique = new Set(minimalCombs)

  console.log("min containers: ", minLen, " combinations with this number: ", minimalCombs.length, " unique: ", unique.size)
  console.log(minimalCombs)
  console.log(unique)
})()