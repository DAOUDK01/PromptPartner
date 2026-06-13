const fs = require('fs');
const path = require('path');

// Create a simple blue square icon using PNG buffer
function createIcon(size) {
  // Create a buffer for a solid blue PNG
  // Simplified minimal PNG structure
  const pngHeader = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  
  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(size, 0);
  ihdrData.writeUInt32BE(size, 4);
  ihdrData.writeUInt8(8, 8); // Bit depth
  ihdrData.writeUInt8(2, 9); // Color type (RGB)
  ihdrData.writeUInt8(0, 10); // Compression method
  ihdrData.writeUInt8(0, 11); // Filter method
  ihdrData.writeUInt8(0, 12); // Interlace method
  const ihdr = createChunk('IHDR', ihdrData);
  
  // IDAT chunk (solid blue pixels)
  const pixelData = Buffer.alloc(size * size * 3 + size);
  let offset = 0;
  for (let y = 0; y < size; y++) {
    pixelData[offset++] = 0; // Filter type
    for (let x = 0; x < size; x++) {
      pixelData[offset++] = 79; // R (blueish)
      pixelData[offset++] = 70; // G
      pixelData[offset++] = 229; // B
    }
  }
  const idat = createChunk('IDAT', zlib.deflateSync(pixelData));
  
  // IEND chunk
  const iend = createChunk('IEND', Buffer.alloc(0));
  
  return Buffer.concat([pngHeader, ihdr, idat, iend]);
}

function createChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  
  const typeBuf = Buffer.from(type, 'ascii');
  
  const crc = crc32(Buffer.concat([typeBuf, data]));
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc, 0);
  
  return Buffer.concat([length, typeBuf, data, crcBuf]);
}

// Simple CRC32 implementation
function crc32(data) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < data.length; i++) {
    crc = (crc >>> 8) ^ crcTable[(crc ^ data[i]) & 0xFF];
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

const crcTable = (function() {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c;
  }
  return table;
})();

// Import zlib
const zlib = require('zlib');

// Generate icons
[16, 48, 128].forEach(size => {
  const iconPath = path.join(__dirname, 'icons', `icon${size}.png`);
  fs.writeFileSync(iconPath, createIcon(size));
  console.log(`Generated icon: ${iconPath}`);
});
