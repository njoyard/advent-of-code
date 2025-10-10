

(async function() {
  let knowledge = `children: 3
cats: 7
samoyeds: 2
pomeranians: 3
akitas: 0
vizslas: 0
goldfish: 5
trees: 3
cars: 2
perfumes: 1`.split('\n').filter(Boolean).reduce((k, line) => {
    let [, what, count] = line.match(/(.*): (.*)/)
    k[what] = Number(count)
    return k
  }, {})

  let input = await (await fetch('https://adventofcode.com/2015/day/16/input')).text()
  let sues = input.split('\n').filter(Boolean).map(line => {
    let [, num, p1, v1, p2, v2, p3, v3] = line.match(/Sue (\d+): (.*): (\d+), (.*): (\d+), (.*): (\d+)/)
    let sue = {num:Number(num)}
    sue[p1] = Number(v1)
    sue[p2] = Number(v2)
    sue[p3] = Number(v3)
    return sue
  })

  let matches = sues.filter(sue => {
    for (let k in sue) {
      if (k !== 'num') {
        if (sue[k] !== knowledge[k]) {
          return false
        }
      }
    }

    return true
  })

  console.log(matches)

  // part 2

  matches = sues.filter(sue => {
    for (let k in sue) {
      if (k === 'cats' || k === 'trees') {
        if (sue[k] <= knowledge[k]) {
          return false
        }
      } else if (k === 'pomeranians' || k === 'goldfish') {
        if (sue[k] >= knowledge[k]) {
          return false
        }
      } else if (k !== 'num') {
        if (sue[k] !== knowledge[k]) {
          return false
        }
      }
    }

    return true
  })

  console.log(matches)
})()