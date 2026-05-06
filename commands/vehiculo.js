const { SlashCommandBuilder } = require('discord.js');
const { db } = require('../database');

module.exports = {
  data: new SlashCommandBuilder().setName('vehiculo').setDescription('Registra un vehículo')
    .addStringOption(o => o.setName('patente').setDescription('Patente única').setRequired(true))
    .addStringOption(o => o.setName('marca').setDescription('Marca').setRequired(true))
    .addStringOption(o => o.setName('modelo').setDescription('Modelo').setRequired(true))
    .addIntegerOption(o => o.setName('año').setDescription('Año').setRequired(true))
    .addStringOption(o => o.setName('color').setDescription('Color').setRequired(true))
    .addStringOption(o => o.setName('foto').setDescription('URL de la foto').setRequired(false)),
  async execute(interaction) {
    const personaje = db.prepare('SELECT * FROM personajes WHERE user_id=?').get(interaction.user.id);
    if (!personaje) return interaction.reply({content:'Regístrate con /registrar.', ephemeral:true});

    const patente = interaction.options.getString('patente');
    const existe = db.prepare('SELECT * FROM vehiculos WHERE patente=?').get(patente);
    if (existe) return interaction.reply({content:'Esa patente ya existe.', ephemeral:true});

    db.prepare('INSERT INTO vehiculos (patente, propietario_id, marca, modelo, color, año, foto_url) VALUES (?,?,?,?,?,?,?)')
      .run(patente, interaction.user.id,
        interaction.options.getString('marca'),
        interaction.options.getString('modelo'),
        interaction.options.getString('color'),
        interaction.options.getInteger('año'),
        interaction.options.getString('foto') || null);

    await interaction.reply({ embeds: [{ color: 0x696969, title: '🚙 Vehículo registrado', fields: [
      { name: 'Patente', value: patente }, { name: 'Propietario', value: personaje.nombre },
      { name: 'Marca/Modelo', value: `${interaction.options.getString('marca')} ${interaction.options.getString('modelo')}` },
      { name: 'Año', value: `${interaction.options.getInteger('año')}` },
      { name: 'Color', value: interaction.options.getString('color') }
    ]}]});
  }
};
