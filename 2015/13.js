function getArrangements(guests) {
  // Start with a table size of 3 as there is a single possible arrangement for 3 guests
  let arrangements = [[guests.shift(), guests.shift(), guests.shift()]]
  let tableSize = 3

  // Generate all possible new arrangements one additional guest at a time
  for (let guest of guests) {
    let newArrangements = []

    // For each existing arrangement...
    while (arrangements.length) {
      let arrangement = arrangements.shift()

      // ...there are as many places to put the additional guest as there are guests already placed.
      // Generate a new arrangement for each of those places
      for (let i = 0; i < tableSize; i++) {
        let newArrangement = [...arrangement]
        newArrangement.splice(i, 0, guest)
        newArrangements.push(newArrangement)
      }
    }

    arrangements = newArrangements

    // Now table size is 1 more
    tableSize++
  }

  return arrangements
}


function rateArrangement(arrangement, data) {
  let score = 0
  for (let i = 0; i < arrangement.length; i++) {
    let who = arrangement[i]
    let whom1 = arrangement[(i + 1) % arrangement.length]
    let whom2 = arrangement[(i - 1 + arrangement.length) % arrangement.length]

    score += (data.find(x => x.who === who && x.whom === whom1) || {change:0}).change
    score += (data.find(x => x.who === who && x.whom === whom2) || {change:0}).change
  }
  return score
}

(async function() {
  let input = await (await fetch('https://adventofcode.com/2015/day/13/input')).text()
  let guests = new Set()
  let data = input.split('\n').filter(Boolean).map(line => {
    let [, who, sign, change, whom] = line.match(/(.*) would (gain|lose) (\d+) happiness units by sitting next to (.*)\./)

    guests.add(who)
    guests.add(whom)
    return {
      who,
      whom,
      change: (sign === 'lose' ? -1 : 1) * Number(change)
    }
  })

  console.log(data)
  
  let arrangements = getArrangements([...guests])

  console.log(arrangements)

  let scores = arrangements.map(arr => rateArrangement(arr, data))

  console.log('max score', Math.max(...scores))

  // part 2

  guests.add('ME!') // part 2

  arrangements = getArrangements([...guests])

  console.log(arrangements)

  scores = arrangements.map(arr => rateArrangement(arr, data))

  console.log('max score', Math.max(...scores))
})()


