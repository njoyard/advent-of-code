
function getImageLayers(data, w, h) {
  let layers = []
  for (let l = 0; l < data.length / (w*h); l++) {
    layers.push(data.slice(w*h*l, w*h*(l+1)))
  }
  return layers
}
function countPixels(data, value) {
  return data.filter(pixel => pixel === value).length
}
function imageChecksum(data, w, h) {
  let layers = getImageLayers(data, w, h);
  let minZeroes = Infinity
  let minZLayer = null
  for (let layer of layers) {
    let zeroes = countPixels(layer, 0)
    if (zeroes < minZeroes) {
      minZeroes = zeroes
      minZLayer = layer
    }
  }

  return countPixels(minZLayer, 1) * countPixels(minZLayer, 2)
}
(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/8/input')
  let input = await resp.text()
  let width = 25
  let height = 6
  
  console.log('checksum=', imageChecksum([...input.trim()].map(Number), width, height))
})()
