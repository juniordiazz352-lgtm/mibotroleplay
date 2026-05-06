const { createCanvas, loadImage } = require('canvas');
const axios = require('axios');

async function generateDNIImage(personaje, dniData, opt = {}) {
  const canvas = createCanvas(750, 450);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, 750, 450);
  ctx.fillStyle = opt.esExtranjero ? '#285E28' : '#19468C'; ctx.fillRect(0, 0, 750, 100);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '36px Arial';
  ctx.fillText(opt.esExtranjero ? 'FOREIGN NATIONAL ID' : 'FLORIDA IDENTIFICATION CARD', 20, 60);

  if (personaje.roblox_id) {
    const avatarUrl = `https://www.roblox.com/headshot-thumbnail/image?userId=${personaje.roblox_id}&width=420&height=420&format=png`;
    try {
      const resp = await axios.get(avatarUrl, { responseType: 'arraybuffer' });
      const avatar = await loadImage(Buffer.from(resp.data));
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
      ctx.strokeRect(580, 120, 140, 140);
      ctx.drawImage(avatar, 580, 120, 140, 140);
    } catch (e) {}
  }

  ctx.fillStyle = '#000'; ctx.font = '22px Arial';
  let y = 140;
  ctx.fillText(`Name: ${personaje.nombre}`, 20, y); y += 28;
  ctx.fillText(`Age: ${personaje.edad}`, 20, y); y += 28;
  ctx.fillText(`Gender: ${personaje.genero}`, 20, y); y += 28;
  ctx.fillText(`ID Number: ${dniData.numero_dni}`, 20, y); y += 28;
  ctx.fillText(`Issued: ${dniData.fecha_emision}`, 20, y); y += 28;

  if (opt.esExtranjero) {
    ctx.fillText(`Nationality: ${opt.nacionalidad}`, 20, y); y += 28;
    ctx.fillText(`Passport No: ${opt.numero_pasaporte}`, 20, y); y += 28;
    ctx.fillText(`Expiration: ${dniData.fecha_vencimiento}`, 20, y); y += 28;
  }
  ctx.fillText(`Signature: ${dniData.firma || '___________'}`, 20, y+20);

  return canvas.toBuffer('image/png');
}
module.exports = { generateDNIImage };
