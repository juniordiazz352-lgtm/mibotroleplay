const { SlashCommandBuilder } = require('discord.js');
const { db } = require('../database');

module.exports = {
  data: new SlashCommandBuilder().setName('ver-vehiculos').setDescription('Lista tus vehículos'),
  async execute(interaction) {
    const vehiculos = db.prepare('SELECT * FROM vehiculos WHERE propietario_id=?').all(interaction.user.id);
    if (!vehiculos.length) return interaction.reply({content:'No tienes vehículos.', ephemeral:true});
    const lista = vehiculos.map(v => `**${v.patente}** - ${v.marca} ${v.modelo} (${v.año})`).join('\n');
    await interaction.reply({embeds:[{color:0x696969,title:'🚗 Tus vehículos',description:lista}]});
  }
};
