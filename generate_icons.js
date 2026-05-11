// 生成 tabBar 图标和头像占位 PNG 文件
// 使用纯 JS 生成最小 PNG (无需 canvas 库)

const fs = require('fs')
const path = require('path')

function createMinimalPNG(width, height, fillColor) {
  // 生成最小合法 PNG 文件 (IHDR + IDAT + IEND)
  // fillColor: [R, G, B, A]

  function crc32(buf) {
    let crc = 0xffffffff
    const table = new Int32Array(256)
    for (let i = 0; i < 256; i++) {
      let c = i
      for (let j = 0; j < 8; j++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1)
      table[i] = c
    }
    for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8)
    return (crc ^ 0xffffffff) >>> 0
  }

  function makeChunk(type, data) {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length)
    const typeB = Buffer.from(type, 'ascii')
    const crcData = Buffer.concat([typeB, data])
    const crcVal = crc32(crcData)
    const crcB = Buffer.alloc(4)
    crcB.writeUInt32BE(crcVal)
    return Buffer.concat([len, typeB, data, crcB])
  }

  // PNG signature
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

  // IHDR
  const ihdrData = Buffer.alloc(13)
  ihdrData.writeUInt32BE(width, 0)
  ihdrData.writeUInt32BE(height, 4)
  ihdrData[8] = 8  // bit depth
  ihdrData[9] = 6  // color type (RGBA)
  ihdrData[10] = 0 // compression
  ihdrData[11] = 0 // filter
  ihdrData[12] = 0 // interlace
  const ihdr = makeChunk('IHDR', ihdrData)

  // IDAT - raw pixel data with filter byte 0 per row
  const raw = []
  for (let y = 0; y < height; y++) {
    raw.push(0) // filter: none
    for (let x = 0; x < width; x++) {
      // Draw simple icon shapes
      const cx = width / 2, cy = height / 2
      const dx = x - cx, dy = y - cy
      const dist = Math.sqrt(dx * dx + dy * dy)
      const r = Math.min(width, height) / 2 - 2

      let pixel = fillColor
      if (dist < r * 0.85) {
        pixel = fillColor
      } else if (dist < r) {
        pixel = [fillColor[0], fillColor[1], fillColor[2], Math.round(fillColor[3] * (r - dist) / (r * 0.15))]
      } else {
        pixel = [0, 0, 0, 0]
      }
      raw.push(pixel[0], pixel[1], pixel[2], pixel[3])
    }
  }
  const rawBuf = Buffer.from(raw)

  // zlib compress (deflate with no compression - stored blocks)
  const zlibData = []
  zlibData.push(0x78, 0x01) // zlib header
  // Store as one block
  const blockLen = rawBuf.length
  zlibData.push(0x01) // BFINAL=1, BTYPE=00 (stored)
  zlibData.push(blockLen & 0xff, (blockLen >> 8) & 0xff)
  zlibData.push(~blockLen & 0xff, (~blockLen >> 8) & 0xff)
  for (let i = 0; i < rawBuf.length; i++) zlibData.push(rawBuf[i])
  // Adler32 checksum
  let s1 = 1, s2 = 0
  for (let i = 0; i < rawBuf.length; i++) {
    s1 = (s1 + rawBuf[i]) % 65521
    s2 = (s2 + s1) % 65521
  }
  zlibData.push((s2 >> 8) & 0xff, s2 & 0xff, (s1 >> 8) & 0xff, s1 & 0xff)

  const idat = makeChunk('IDAT', Buffer.from(zlibData))

  // IEND
  const iend = makeChunk('IEND', Buffer.alloc(0))

  return Buffer.concat([sig, ihdr, idat, iend])
}

function createIconPNG(width, height, iconType, color) {
  // Generate icon PNG with simple shapes
  function crc32(buf) {
    let crc = 0xffffffff
    const table = new Int32Array(256)
    for (let i = 0; i < 256; i++) {
      let c = i
      for (let j = 0; j < 8; j++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1)
      table[i] = c
    }
    for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8)
    return (crc ^ 0xffffffff) >>> 0
  }

  function makeChunk(type, data) {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length)
    const typeB = Buffer.from(type, 'ascii')
    const crcData = Buffer.concat([typeB, data])
    const crcVal = crc32(crcData)
    const crcB = Buffer.alloc(4)
    crcB.writeUInt32BE(crcVal)
    return Buffer.concat([len, typeB, data, crcB])
  }

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdrData = Buffer.alloc(13)
  ihdrData.writeUInt32BE(width, 0)
  ihdrData.writeUInt32BE(height, 4)
  ihdrData[8] = 8; ihdrData[9] = 6; ihdrData[10] = 0; ihdrData[11] = 0; ihdrData[12] = 0
  const ihdr = makeChunk('IHDR', ihdrData)

  const raw = []
  const cx = width / 2, cy = height / 2
  const [R, G, B] = color

  for (let y = 0; y < height; y++) {
    raw.push(0)
    for (let x = 0; x < width; x++) {
      let A = 0
      const dx = x - cx, dy = y - cy

      if (iconType === 'home') {
        // House: triangle roof + rectangle body
        const roofY = cy - height * 0.1
        const baseY = cy + height * 0.2
        const topY = cy - height * 0.35
        // Roof triangle
        if (y >= topY && y <= roofY) {
          const progress = (y - topY) / (roofY - topY)
          const halfW = progress * width * 0.4
          if (Math.abs(dx) <= halfW) A = 255
        }
        // Body rectangle
        if (y > roofY && y <= baseY) {
          if (Math.abs(dx) <= width * 0.32) A = 255
        }
      } else if (iconType === 'order') {
        // Document: rectangle with lines
        const topY = cy - height * 0.3
        const botY = cy + height * 0.3
        const left = cx - width * 0.25
        const right = cx + width * 0.25
        if (y >= topY && y <= botY && x >= left && x <= right) A = 255
        // Lines inside
        if (y >= topY + 4 && y <= botY - 4) {
          const lineYs = [topY + height*0.12, topY + height*0.22, topY + height*0.32]
          for (const ly of lineYs) {
            if (Math.abs(y - ly) <= 1 && x >= left + 3 && x <= right - 3) A = 255
          }
        }
      } else if (iconType === 'user') {
        // Person: circle head + rounded body
        const headR = height * 0.12
        const headCy = cy - height * 0.18
        const headDist = Math.sqrt(dx*dx + (y-headCy)*(y-headCy))
        if (headDist <= headR) A = 255
        // Body arc
        const bodyTopY = headCy + headR + 2
        const bodyBotY = cy + height * 0.3
        if (y >= bodyTopY && y <= bodyBotY) {
          const progress = (y - bodyTopY) / (bodyBotY - bodyTopY)
          const bodyW = width * 0.3 * (1 - progress * 0.3)
          if (Math.abs(dx) <= bodyW) A = 255
        }
      } else if (iconType === 'schedule') {
        const topY = cy - height * 0.28
        const botY = cy + height * 0.26
        const left = cx - width * 0.28
        const right = cx + width * 0.28
        const ringLeft = cx - width * 0.16
        const ringRight = cx + width * 0.16
        if (x >= left && x <= right && y >= topY && y <= botY) A = 255
        if (x >= left + 4 && x <= right - 4 && y >= topY + 12 && y <= botY - 4) A = 0
        if (Math.abs(x - ringLeft) <= 3 && y >= topY - 6 && y <= topY + 8) A = 255
        if (Math.abs(x - ringRight) <= 3 && y >= topY - 6 && y <= topY + 8) A = 255
        if (x >= left + 6 && x <= right - 6 && Math.abs(y - (topY + 18)) <= 2) A = 255
        const dayCx = cx
        const dayCy = cy + height * 0.04
        const dayR = width * 0.1
        const dayDist = Math.sqrt((x - dayCx) * (x - dayCx) + (y - dayCy) * (y - dayCy))
        if (dayDist <= dayR) A = 255
      } else if (iconType === 'avatar') {
        // Circle avatar
        const dist = Math.sqrt(dx*dx + dy*dy)
        const r = Math.min(width, height) / 2 - 1
        if (dist < r * 0.85) A = 255
        else if (dist < r) A = Math.round(255 * (r - dist) / (r * 0.15))
      }

      raw.push(R, G, B, A)
    }
  }
  const rawBuf = Buffer.from(raw)

  const zlibData = []
  zlibData.push(0x78, 0x01)
  const blockLen = rawBuf.length
  zlibData.push(0x01)
  zlibData.push(blockLen & 0xff, (blockLen >> 8) & 0xff)
  zlibData.push(~blockLen & 0xff, (~blockLen >> 8) & 0xff)
  for (let i = 0; i < rawBuf.length; i++) zlibData.push(rawBuf[i])
  let s1 = 1, s2 = 0
  for (let i = 0; i < rawBuf.length; i++) { s1 = (s1 + rawBuf[i]) % 65521; s2 = (s2 + s1) % 65521 }
  zlibData.push((s2 >> 8) & 0xff, s2 & 0xff, (s1 >> 8) & 0xff, s1 & 0xff)
  const idat = makeChunk('IDAT', Buffer.from(zlibData))
  const iend = makeChunk('IEND', Buffer.alloc(0))

  return Buffer.concat([sig, ihdr, idat, iend])
}

const outDir = path.join(__dirname, 'images')

// tabBar icons (81x81 recommended for WeChat Mini Program)
const icons = [
  { name: 'home.png', type: 'home', color: [153, 153, 153] },
  { name: 'home_active.png', type: 'home', color: [63, 120, 255] },
  { name: 'order.png', type: 'order', color: [153, 153, 153] },
  { name: 'order_active.png', type: 'order', color: [63, 120, 255] },
  { name: 'schedule.png', type: 'schedule', color: [126, 138, 167] },
  { name: 'schedule_active.png', type: 'schedule', color: [63, 120, 255] },
  { name: 'user.png', type: 'user', color: [153, 153, 153] },
  { name: 'user_active.png', type: 'user', color: [63, 120, 255] },
]

for (const icon of icons) {
  const png = createIconPNG(81, 81, icon.type, icon.color)
  fs.writeFileSync(path.join(outDir, icon.name), png)
}

// Avatar placeholders (100x100)
const avatars = ['avatar1.png', 'avatar2.png', 'avatar3.png', 'avatar4.png', 'avatar5.png', 'default_avatar.png']
const avatarColors = [[14,165,233], [56,189,248], [39,174,96], [155,89,182], [231,76,60], [200,200,200]]
for (let i = 0; i < avatars.length; i++) {
  const png = createIconPNG(100, 100, 'avatar', avatarColors[i])
  fs.writeFileSync(path.join(outDir, avatars[i]), png)
}

console.log('All icons generated!')