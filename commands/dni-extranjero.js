const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const { db } = require('../database');
const { generateDNIImage } = require('../imageGenerator');

module.exports = {
  data: new SlashCommandBuilder().setName('dni-extranjero').setDescription('Genera DNI Extranjero')
    .addStringOption(o => o.setName('nacionalidad').setDescription('País de origen').setRequired(true)),
  async execute(interaction) {
    const personaje = db.prepare('SELECT * FROM personajes WHERE user_id=?').get(interaction.user.id);
    if (!personaje) return interaction.reply({ content: 'Regístrate con /registrar.', ephemeral: true });

    const nacionalidad = interaction.options.getString('nacionalidad');
    let dni = db.prepare('SELECT * FROM dni_extranjero WHERE user_id=? AND nacionalidad=?').get(interaction.user.id, nacionalidad);
    if (!dni) {
      const pasaporte = 'PA' + String(Math.floor(Math.random()*900000)+100000);
      const emision = new Date().toLocaleDateString('en-US');
      const vencimiento = new Date(Date.now() + 31536000000).toLocaleDateString('en-US'); // +1 año
      db.prepare('INSERT INTO dni_extranjero (user_id, nacionalidad, numero_pasaporte, fecha_emision, fecha_vencimiento) VALUES (?,?,?,?,?)')
        .run(interaction.user.id, nacionalidad, pasaporte, emision, vencimiento);
      dni = { numero_pasaporte: pasaporte, fecha_emision: emision, fecha_vencimiento: vencimiento };
    }

    const buffer = await generateDNIImage(personaje, dni, { esExtranjero: true, nacionalidad, numero_pasaporte: dni.numero_pasaporte });
    const attachment = new AttachmentBuilder(buffer, { name: 'dni-extranjero.png' });
    const embed = { color: 0x228B22, title: '🌍 DNI Extranjero', image: { url: 'attachment://dni-extranjero.png' },
      fields: [
        { name: 'Nombre', value: personaje.nombre },
        { name: 'Nacionalidad', value: nacionalidad },
        { name: 'Pasaporte', value: dni.numero_pasaporte },
        { name: 'Vencimiento', value: dni.fecha_vencimiento }
      ]};
    await interaction.reply({ embeds: [embed], files: [attachment], ephemeral: true });
  }
};
