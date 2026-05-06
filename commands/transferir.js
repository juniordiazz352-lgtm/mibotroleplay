const { SlashCommandBuilder } = require('discord.js');
const { db } = require('../database');

module.exports = {
  data: new SlashCommandBuilder().setName('transferir').setDescription('Transfiere un vehículo a otro usuario')
    .addStringOption(o => o.setName('patente').setDescription('Patente').setRequired(true))
    .addUserOption(o => o.setName('nuevo').setDescription('Nuevo dueño').setRequired(true)),
  async execute(interaction) {
    const patente = interaction.options.getString('patente');
    const vehiculo = db.prepare('SELECT * FROM vehiculos WHERE patente=? AND propietario_id=?').get(patente, interaction.user.id);
    if (!vehiculo) return interaction.reply({content:'No eres dueño o no existe.', ephemeral:true});
    const nuevo = interaction.options.getUser('nuevo');
    db.prepare('UPDATE vehiculos SET propietario_id=? WHERE patente=?').run(nuevo.id, patente);
    await interaction.reply({embeds:[{color:0x00FF00,title:'Transferencia exitosa',description:`${patente} ahora pertenece a ${nuevo.tag}`}]});
  }
};
