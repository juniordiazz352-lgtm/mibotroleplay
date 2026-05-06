const { SlashCommandBuilder } = require('discord.js');
const { db } = require('../database');

module.exports = {
  data: new SlashCommandBuilder().setName('ver-personaje').setDescription('Muestra tu personaje'),
  async execute(interaction) {
    const p = db.prepare('SELECT * FROM personajes WHERE user_id=?').get(interaction.user.id);
    if (!p) return interaction.reply({content:'No registrado.', ephemeral:true});
    await interaction.reply({embeds:[{color:0x00FF00,title:'Tu personaje',fields:[
      {name:'Nombre',value:p.nombre},{name:'Edad',value:`${p.edad}`},{name:'Género',value:p.genero},{name:'Roblox',value:p.roblox_username}
    ]}]});
  }
};
