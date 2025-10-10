function walkObject(obj, nodeCB) {
  nodeCB(obj)

  if (Array.isArray(obj)) {
    for (let item of obj) {
      walkObject(item, nodeCB)
    }
  } else if (typeof obj === 'object') {
    // part2
    for (let key in obj) {
      if (obj[key] === "red") return
    }

    for (let key in obj) {
      walkObject(obj[key], nodeCB)
    }
  }
}

(async function() {
  let input = await (await fetch('https://adventofcode.com/2015/day/12/input')).text()
  let data = JSON.parse(input)
  let total = 0

  walkObject(data, (node) => {
    if (typeof node === 'number') {
      total += node
    }
  })

  console.log("total", total)
})()