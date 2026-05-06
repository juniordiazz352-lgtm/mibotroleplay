const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const { db } = require('../database');
const { generateDNIImage } = require('../imageGenerator');

function genNumero() { return 'FL-' + String(Math.floor(Math.random()*90000000)+10000000); }

module.exports = {
  data: new SlashCommandBuilder().setName('dni').setDescription('Genera tu DNI Nacional de Florida'),
  async execute(interaction) {
    const personaje = db.prepare('SELECT * FROM personajes WHERE user_id=?').get(interaction.user.id);
    if (!personaje) return interaction.reply({ content: 'Regístrate primero con /registrar.', ephemeral: true });

    let dni = db.prepare('SELECT * FROM dni_nacional WHERE user_id=?').get(interaction.user.id);
    if (!dni) {
      const numero = genNumero();
      const fecha = new Date().toLocaleDateString('en-US');
      db.prepare('INSERT INTO dni_nacional (user_id, numero_dni, fecha_emision, firma) VALUES (?,?,?,?)').run(interaction.user.id, numero, fecha, personaje.nombre);
      dni = db.prepare('SELECT * FROM dni_nacional WHERE user_id=?').get(interaction.user.id);
    }

    const buffer = await generateDNIImage(personaje, dni, { esExtranjero: false });
    const attachment = new AttachmentBuilder(buffer, { name: 'dni-nacional.png' });

    const embed = { color: 0x1E90FF, title: '🆔 DNI Nacional de Florida', image: { url: 'attachment://dni-nacional.png' },
      fields: [
        { name: 'Nombre', value: personaje.nombre },
        { name: 'Número ID', value: dni.numero_dni },
        { name: 'Emitido', value: dni.fecha_emision }
      ]};
    await interaction.reply({ embeds: [embed], files: [attachment], ephemeral: true });
  }
};
