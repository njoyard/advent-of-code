
function getSegments(path) {
  let segments = []
  let x = 0, y = 0
  for (let movement of path) {
    let dir = movement[0]
    let len = Number(movement.substr(1))
    let [xto, yto] = [x, y]
    switch(dir) {
      case 'U':
        yto += len
        break
      case 'D':
        yto -= len
        break
      case 'L':
        xto -= len
        break
      case 'R':
        xto += len
        break
      default:
        throw new Error(`Invalid direction ${dir} in ${movement}`)
    }
    segments.push({
      xmin: Math.min(x, xto), 
      ymin: Math.min(y, yto), 
      xmax: Math.max(x, xto),
      ymax: Math.max(y, yto),
      horz: dir === 'L' || dir === 'R'
    })
    x = xto
    y = yto
  }
  console.log('segments for path ', path, ':', segments)
  return segments
}
function compareSegments(a, b) {
  if (Math.abs(a.xmin) === Math.abs(b.xmin)) {
    return Math.abs(a.ymin) - Math.abs(b.ymin)
  } else {
    return Math.abs(a.xmin) - Math.abs(b.xmin)
  }
}
function getMinIntersectionDistance(path1, path2) {
  let segs1 = getSegments(path1).sort(compareSegments)
  let segs2 = getSegments(path2).sort(compareSegments)
  let minDistance = Infinity;
  for (let seg1 of segs1) {
    let {xmin: xmin1, xmax: xmax1, ymin: ymin1, ymax: ymax1, horz: horz1} = seg1
    if (Math.abs(xmin1) + Math.abs(ymin1) > minDistance) continue;
    for (let seg2 of segs2) {
      let {xmin: xmin2, xmax: xmax2, ymin: ymin2, ymax: ymax2, horz: horz2} = seg2
      if (Math.abs(xmin2) + Math.abs(ymin2) > minDistance) continue;
      if (horz1 && horz2) {
        // Both horizontal, intersect only if same y
        if (ymin1 === ymin2) {
          for (let x = Math.max(xmin1, xmin2); x <= Math.min(xmax1, xmax2); x++) {
            let dist = Math.abs(x) + Math.abs(ymin1)
            if (dist !== 0) {
              minDistance = Math.min(minDistance, dist)
            }
          }
        }
      } else if (!horz1 && !horz2) {
        // Both vertical, intersect only if same x
        if (xmin1 === xmin2) {
          for (let y = Math.max(ymin1, ymin2); x <= Math.min(ymax1, ymax2); y++) {
            let dist = Math.abs(xmin1) + Math.abs(y)
            if (dist !== 0) {
              minDistance = Math.min(minDistance, dist)
            }
          }
        }
      } else if (xmin1 <= xmin2 && xmax1 >= xmin2 && ymin1 <= ymax2 && ymax1 >= ymin2) {
        if (horz1) {
          let dist = Math.abs(xmin2) + Math.abs(ymin1)
          if (dist !== 0) {
            minDistance = Math.min(minDistance, dist)
          }
        } else {
          let dist = Math.abs(xmin1) + Math.abs(ymin2)
          if (dist !== 0) {
            minDistance = Math.min(minDistance, dist)
          }
        }
      }
    }
  }
  return minDistance
}
(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/3/input')
  let input = await resp.text()
  let [first, second] = input.split(/\n/).map(line => line.split(/,/g))
  console.log('min distance', getMinIntersectionDistance(first, second))
})()