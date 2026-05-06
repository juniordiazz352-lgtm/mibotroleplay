const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const { db } = require('../database');
const { createCanvas, loadImage } = require('canvas');
const axios = require('axios');

module.exports = {
  data: new SlashCommandBuilder().setName('licencia').setDescription('Emite licencia de conducir')
    .addStringOption(o => o.setName('categorias').setDescription('A,B,C separadas por coma').setRequired(true))
    .addStringOption(o => o.setName('restricciones').setDescription('Restricciones (ej: lentes)')),
  async execute(interaction) {
    const personaje = db.prepare('SELECT * FROM personajes WHERE user_id=?').get(interaction.user.id);
    if (!personaje) return interaction.reply({ content: 'Regístrate con /registrar.', ephemeral: true });

    const categorias = interaction.options.getString('categorias').toUpperCase();
    const restricciones = interaction.options.getString('restricciones') || 'Ninguna';
    const emision = new Date().toLocaleDateString('en-US');
    const vencimiento = new Date(Date.now() + 157680000000).toLocaleDateString('en-US'); // 5 años

    db.prepare('INSERT OR REPLACE INTO licencias (user_id, categorias, restricciones, fecha_emision, fecha_vencimiento) VALUES (?,?,?,?,?)')
      .run(interaction.user.id, categorias, restricciones, emision, vencimiento);

    // Crear imagen de licencia
    const canvas = createCanvas(600, 380);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0,0,600,380);
    ctx.fillStyle = '#B22222'; ctx.fillRect(0,0,600,70);
    ctx.fillStyle = '#FFF'; ctx.font = '32px Arial'; ctx.fillText('FLORIDA DRIVER LICENSE', 20, 50);

    // Foto Roblox
    if (personaje.roblox_id) {
      try {
        const resp = await axios.get(`https://www.roblox.com/headshot-thumbnail/image?userId=${personaje.roblox_id}&width=420&height=420&format=png`, {responseType:'arraybuffer'});
        const img = await loadImage(Buffer.from(resp.data));
        ctx.drawImage(img, 420, 90, 140, 140);
      } catch(e){}
    }

    ctx.fillStyle = '#000'; ctx.font = '22px Arial';
    let y = 100;
    ctx.fillText(`Name: ${personaje.nombre}`, 20, y); y+=28;
    ctx.fillText(`DL Number: ${personaje.user_id.slice(0,8).toUpperCase()}`, 20, y); y+=28;
    ctx.fillText(`Class: ${categorias}`, 20, y); y+=28;
    ctx.fillText(`Restrictions: ${restricciones}`, 20, y); y+=28;
    ctx.fillText(`Issued: ${emision}`, 20, y); y+=28;
    ctx.fillText(`Expires: ${vencimiento}`, 20, y);

    const buffer = canvas.toBuffer('image/png');
    const attachment = new AttachmentBuilder(buffer, { name: 'licencia.png' });

    await interaction.reply({ embeds: [{ color: 0xB22222, title: '🚗 Licencia de Conducir', image: { url: 'attachment://licencia.png' },
      fields: [
        { name: 'Categorías', value: categorias },
        { name: 'Vencimiento', value: vencimiento }
      ]}], files: [attachment], ephemeral: true });
  }
};
