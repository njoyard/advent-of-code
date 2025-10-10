function increment(pass) {
  if (pass.length === 0) return ''

  if (pass[0] === 'z') {
    return `a${increment(pass.substr(1))}`
  } else {
    return `${String.fromCharCode(pass.charCodeAt(0) + 1)}${pass.substr(1)}`
  }
}

function valid(pass) {
  if (pass.match(/[iol]/)) return false
  if (!pass.match(/(.)\1.*(?!\1\1)(.)\2/)) return false
  if (!pass.match(getSuitRX())) return false

  return true
}

suitRX = null
function getSuitRX() {
  if (suitRX === null) {
    let suits = []
    for (let i = 'a'; i < 'y'; i = String.fromCharCode(i.charCodeAt(0) + 1)) {
      suits.push(`${String.fromCharCode(i.charCodeAt(0) + 2)}${String.fromCharCode(i.charCodeAt(0) + 1)}${i}`)
    }
    suitRX = new RegExp(`(${suits.join('|')})`)
  }
  return suitRX
}

(function() {
  //let previousPassword = 'hepxcrrq' // part1
  let previousPassword = 'hepxxyzz' // part2
  let cur = [...previousPassword].reverse().join('')

  cur = increment(cur)
  while (!valid(cur)) {
    cur = increment(cur)
  }

  console.log([...cur].reverse().join(''))
})()