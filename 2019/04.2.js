
(function() {
  let matches = 0
  for (candidate = 272091; candidate <= 815432; candidate++) {
    let isCrescent = true
    let hasAdj = false
    let adj = []
    let prev = 0
    let str = `${candidate}`
    for (let i = 0; i < 6; i++) {
      let num = Number(str[i])
      if (num === prev) {
        adj.push(num)
        hasAdj = true
      }
      if (num < prev) {
        isCrescent = false;
        break
      }
      prev = num
    }
    if (isCrescent && hasAdj) {
      let uniqadj = [...new Set(adj)]
      for (let digit of uniqadj) {
        if (str.match(new RegExp(`${digit}{2}`)) && !str.match(new RegExp(`${digit}{3}`))) {
          matches++
          break
        }
      }
    }
  }
  console.log('matching passwords', matches)
})()
