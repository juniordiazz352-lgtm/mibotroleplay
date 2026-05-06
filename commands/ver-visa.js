const { SlashCommandBuilder } = require('discord.js');
const { db } = require('../database');

module.exports = {
  data: new SlashCommandBuilder().setName('ver-visa').setDescription('Muestra tus visas'),
  async execute(interaction) {
    const visas = db.prepare('SELECT * FROM visas WHERE user_id=?').all(interaction.user.id);
    if (!visas.length) return interaction.reply({content:'No tienes visas.', ephemeral:true});
    const lista = visas.map(v => `**${v.tipo}** de ${v.pais_origen} - ${v.duracion}`).join('\n');
    await interaction.reply({embeds:[{color:0xFF8C00,title:'🛂 Tus visas',description:lista}]});
  }
};
