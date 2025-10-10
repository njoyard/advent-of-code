

function wireset(wires) {
  let assRX = /^([a-z0-9]+) -> ([a-z0-9]+)$/
  let uniRX = /^(NOT) ([a-z0-9]+) -> ([a-z0-9]+)$/
  let duoRX = /^([a-z0-9]+) (RSHIFT|LSHIFT|OR|AND) ([a-z0-9]+) -> ([a-z0-9]+)$/

  let ops = {
    NOT(value) {
      return (~value) & 0xffff
    },
    AND(a, b) {
      return (a & b) & 0xffff
    },
    OR(a, b) {
      return (a | b) & 0xffff
    },
    RSHIFT(a, b) {
      return (a >>> b) & 0xffff
    },
    LSHIFT(a, b) {
      return (a << b) & 0xffff
    }
  }

  let cache = {}
  let set = {
    get(param) {
      if (!isNaN(Number(param))) {
        return Number(param)
      } else {
        if (!(param in wiredefs)) {
          throw new Error(`unknown wire: ${param}`)
        }

        if (param in cache) {
          return cache[param]
        } else {
          cache[param] = wiredefs[param]()
          return cache[param]
        }
      }
    }
  }

  let wiredefs = wires.reduce((defs, wire) => {
    let assMatch = wire.match(assRX)
    let uniMatch = wire.match(uniRX)
    let duoMatch = wire.match(duoRX)

    let op, src, src2, dst

    if (assMatch) {
      let [, src, dst] = assMatch
      defs[dst] = () => set.get(src)
    } else if (uniMatch) {
      [, op, src, dst] = uniMatch
      defs[dst] = () => ops[op](set.get(src))
    } else if (duoMatch) {
      [, src, op, src2, dst] = duoMatch
      defs[dst] = () => ops[op](set.get(src), set.get(src2))
    } else {
      throw new Error(`invalid wire: ${wire}`)
    }

    return defs
  }, {})

  return set
}

(async function() {
  let input = await(await fetch('https://adventofcode.com/2015/day/7/input')).text()
  let ws = wireset(input.split('\n').filter(Boolean))
  
  let a = ws.get("a")
  console.log("a=", a)

  // part 2

  ws = wireset(input.split('\n').filter(Boolean).concat(`${a} -> b`))
  a = ws.get("a")
  console.log("a=", a)
})()