import * as THREE from 'three'

export function createPorcelainTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Nuk u krijua tekstura e tarracës.')
  context.fillStyle = '#d5cec3'
  context.fillRect(0, 0, size, size)
  for (let index = 0; index < 90; index += 1) {
    const tone = 168 + Math.floor(Math.random() * 50)
    context.fillStyle = `rgba(${tone}, ${tone - 8}, ${tone - 16}, 0.07)`
    context.fillRect(Math.random() * size, Math.random() * size, 12 + Math.random() * 36, 3)
  }
  context.fillStyle = '#b3aa9e'
  context.fillRect(0, 0, size, 8)
  context.fillRect(0, 0, 8, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function createDeckTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 512
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Nuk u krijua tekstura e dekut.')
  const boards = [
    ['#8d6b4e', '#a07b5a', '#6e523c'],
    ['#7d6248', '#947256', '#5e4634'],
    ['#967456', '#b08964', '#74563e'],
  ]
  boards.forEach((tones, index) => {
    const x = index * 86
    context.fillStyle = tones[0]
    context.fillRect(x, 0, 82, 512)
    for (let y = 0; y < 512; y += 3) {
      const shift = Math.sin(y * 0.08 + index) * 10
      const tone = 90 + Math.floor(Math.random() * 40 + shift)
      context.strokeStyle = `rgba(${tone + 20}, ${tone - 4}, ${tone - 28}, 0.28)`
      context.beginPath()
      context.moveTo(x + 2, y)
      context.lineTo(x + 80, y + Math.sin(y * 0.2) * 1.5)
      context.stroke()
    }
    context.fillStyle = tones[2]
    context.fillRect(x, 0, 82, 7)
    context.fillRect(x + 82, 0, 4, 512)
  })
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function createGrassTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Nuk u krijua tekstura e barit.')
  context.fillStyle = '#4f7a3d'
  context.fillRect(0, 0, size, size)
  for (let index = 0; index < 1400; index += 1) {
    const green = 80 + Math.floor(Math.random() * 90)
    context.strokeStyle = `rgba(${green - 40}, ${green + 20}, ${green - 50}, ${0.35 + Math.random() * 0.4})`
    const x = Math.random() * size
    const y = Math.random() * size
    context.beginPath()
    context.moveTo(x, y)
    context.lineTo(x + (Math.random() - 0.5) * 3, y - 5 - Math.random() * 8)
    context.stroke()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function createFoliageTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Nuk u krijua tekstura e gjelbërimit.')
  context.fillStyle = '#1d4a2c'
  context.fillRect(0, 0, size, size)
  for (let index = 0; index < 900; index += 1) {
    const green = 40 + Math.floor(Math.random() * 80)
    context.fillStyle = `rgba(${green - 20}, ${green + 35}, ${green - 10}, 0.85)`
    context.beginPath()
    context.ellipse(
      Math.random() * size,
      Math.random() * size,
      2 + Math.random() * 5,
      1.2 + Math.random() * 2.4,
      Math.random() * Math.PI,
      0,
      Math.PI * 2,
    )
    context.fill()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
