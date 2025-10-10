
function getSegments(path) {
  let segments = []
  let x = 0, y = 0, steps = 0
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
      xfrom: x,
      yfrom: y,
      xmin: Math.min(x, xto), 
      ymin: Math.min(y, yto), 
      xmax: Math.max(x, xto),
      ymax: Math.max(y, yto),
      startsteps: steps,
      horz: dir === 'L' || dir === 'R'
    })
    x = xto
    y = yto
    steps += len
  }
  return segments
}
function stepsFor(segment1, segment2, [xinter, yinter]) {
  if (xinter === 0 && yinter === 0) return Infinity
  let steps1 = segment1.startsteps + (segment1.horz ? Math.abs(xinter - segment1.xfrom) : Math.abs(yinter - segment1.yfrom))
  let steps2 = segment2.startsteps + (segment2.horz ? Math.abs(xinter - segment2.xfrom) : Math.abs(yinter - segment2.yfrom))
  return steps1 + steps2
}
function getMinStepsIntersection(path1, path2) {
  let segs1 = getSegments(path1)
  let segs2 = getSegments(path2)
  let minSteps = Infinity;

  for (let seg1 of segs1) {
    let {xmin: xmin1, xmax: xmax1, ymin: ymin1, ymax: ymax1, horz: horz1} = seg1
    for (let seg2 of segs2) {
      let {xmin: xmin2, xmax: xmax2, ymin: ymin2, ymax: ymax2, horz: horz2} = seg2
      if (horz1 && horz2) {
        // Both horizontal, intersect only if same y
        if (ymin1 === ymin2) {
          for (let x = Math.max(xmin1, xmin2); x <= Math.min(xmax1, xmax2); x++) {
            minSteps = Math.min(minSteps, stepsFor(seg1, seg2, [x, ymin1]))
          }
        }
      } else if (!horz1 && !horz2) {
        // Both vertical, intersect only if same x
        if (xmin1 === xmin2) {
          for (let y = Math.max(ymin1, ymin2); x <= Math.min(ymax1, ymax2); y++) {
            minSteps = Math.min(minSteps, stepsFor(seg1, seg2, [xmin1, y]))
          }
        }
      } else if (xmin1 <= xmin2 && xmax1 >= xmin2 && ymin1 <= ymax2 && ymax1 >= ymin2) {
        if (horz1) {
          minSteps = Math.min(minSteps, stepsFor(seg1, seg2, [xmin2, ymin1]))
        } else {
          minSteps = Math.min(minSteps, stepsFor(seg1, seg2, [xmin1, ymin2]))
        }
      }
    }
  }
  return minSteps
}
(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/3/input')
  let input = await resp.text()
  let [first, second] = input.split(/\n/).map(line => line.split(/,/g))
  console.log('min steps', getMinStepsIntersection(first, second))
})()
