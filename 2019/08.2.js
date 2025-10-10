
function getImageLayers(data, w, h) {
  let layers = []
  for (let l = 0; l < data.length / (w*h); l++) {
    layers.push(data.slice(w*h*l, w*h*(l+1)))
  }
  return layers
}
function stackPixel(above, below) {
  return above === 2 ? below : above
}
function stackImage(data, w, h) {
  let [top, ...layers] = getImageLayers(data, w, h)
  for (let layer of layers) {
    for (let i = 0; i < w*h; i++) {
      top[i] = stackPixel(top[i], layer[i])
    }
  }
  return top
}
function renderImage(data, w, h) {
  let stacked = stackImage(data, w, h)
  let image = ""
  for (let i = 0; i < w*h; i++) {
    if (i && i % w === 0) image += '\n'
    image += stacked[i] === 0 ? ' ' : 'X'
  }
  return image
}
(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/8/input')
  let input = await resp.text()
  let width = 25
  let height = 6
  
  console.log(`rendered image:\n${renderImage([...input.trim()].map(Number), width, height)}`)
})()
