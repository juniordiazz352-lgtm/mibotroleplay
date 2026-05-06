const { SlashCommandBuilder } = require('discord.js');
const { db } = require('../database');
const axios = require('axios');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('registrar').setDescription('Crea tu personaje')
    .addStringOption(o => o.setName('nombre').setDescription('Nombre completo').setRequired(true))
    .addIntegerOption(o => o.setName('edad').setDescription('Edad').setRequired(true))
    .addStringOption(o => o.setName('genero').setDescription('Masculino/Femenino/Otro').setRequired(true)
      .addChoices({name:'Masculino',value:'Masculino'},{name:'Femenino',value:'Femenino'},{name:'Otro',value:'Otro'}))
    .addStringOption(o => o.setName('roblox').setDescription('Usuario de Roblox').setRequired(true)),
  async execute(interaction) {
    const nombre = interaction.options.getString('nombre');
    const edad = interaction.options.getInteger('edad');
    const genero = interaction.options.getString('genero');
    const roblox = interaction.options.getString('roblox');

    let roblox_id = null;
    try {
      const resp = await axios.post('https://users.roblox.com/v1/usernames/users', { usernames: [roblox] });
      if (resp.data.data.length) roblox_id = resp.data.data[0].id;
    } catch {}

    db.prepare(`INSERT OR REPLACE INTO personajes (user_id, nombre, edad, genero, roblox_username, roblox_id) VALUES (?,?,?,?,?,?)`)
      .run(interaction.user.id, nombre, edad, genero, roblox, roblox_id);

    const embed = { color: 0x00FF00, title: '✅ Personaje registrado', fields: [
      { name: 'Nombre', value: nombre }, { name: 'Edad', value: `${edad}` }, { name: 'Género', value: genero },
      { name: 'Roblox', value: roblox + (roblox_id ? ` (ID: ${roblox_id})` : ' (no encontrado)') }
    ]};
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
