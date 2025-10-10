
(function() {
  let matches = 0
  for (candidate = 272091; candidate <= 815432; candidate++) {
    let isCrescent = true
    let hasAdj = false
    let prev = 0
    let str = `${candidate}`
    for (let i = 0; i < 6; i++) {
      let num = Number(str[i])
      if (num === prev) {
        hasAdj = true
      }
      if (num < prev) {
        isCrescent = false;
        break
      }
      prev = num
    }
    if (isCrescent && hasAdj) {
      matches++
    }
  }
  console.log('matching passwords', matches)
})()
