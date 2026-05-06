const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const { db } = require('../database');
const { generateDNIImage } = require('../imageGenerator');

module.exports = {
  data: new SlashCommandBuilder().setName('ver-dni').setDescription('Muestra tu DNI nacional actual'),
  async execute(interaction) {
    const personaje = db.prepare('SELECT * FROM personajes WHERE user_id=?').get(interaction.user.id);
    if (!personaje) return interaction.reply({content:'Regístrate con /registrar.', ephemeral:true});
    const dni = db.prepare('SELECT * FROM dni_nacional WHERE user_id=?').get(interaction.user.id);
    if (!dni) return interaction.reply({content:'No tienes DNI. Usa /dni.', ephemeral:true});
    const buffer = await generateDNIImage(personaje, dni, {esExtranjero:false});
    const attachment = new AttachmentBuilder(buffer, {name:'dni.png'});
    await interaction.reply({embeds:[{color:0x1E90FF,title:'Tu DNI',image:{url:'attachment://dni.png'}}],files:[attachment]});
  }
};
