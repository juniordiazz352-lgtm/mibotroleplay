const { SlashCommandBuilder } = require('discord.js');
const { db } = require('../database');

module.exports = {
  data: new SlashCommandBuilder().setName('patente').setDescription('Consulta un vehículo por patente')
    .addStringOption(o => o.setName('patente').setDescription('Patente').setRequired(true)),
  async execute(interaction) {
    const patente = interaction.options.getString('patente');
    const vehiculo = db.prepare('SELECT * FROM vehiculos WHERE patente=?').get(patente);
    if (!vehiculo) return interaction.reply({content:'Vehículo no encontrado.', ephemeral:true});

    const propietario = db.prepare('SELECT nombre FROM personajes WHERE user_id=?').get(vehiculo.propietario_id);
    const embed = { color: 0x696969, title: '🔍 Consulta de patente', fields: [
      { name: 'Patente', value: vehiculo.patente },
      { name: 'Propietario', value: propietario?.nombre || 'Desconocido' },
      { name: 'Vehículo', value: `${vehiculo.marca} ${vehiculo.modelo} (${vehiculo.año}) - ${vehiculo.color}` }
    ]};
    if (vehiculo.foto_url) embed.image = { url: vehiculo.foto_url };
    await interaction.reply({ embeds: [embed] });
  }
};
