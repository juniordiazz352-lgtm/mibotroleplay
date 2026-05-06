const { SlashCommandBuilder } = require('discord.js');
const { db } = require('../database');

module.exports = {
  data: new SlashCommandBuilder().setName('visa').setDescription('Emite una visa')
    .addStringOption(o => o.setName('tipo').setDescription('Tipo de visa').setRequired(true)
      .addChoices({name:'Turista',value:'Turista'},{name:'Trabajo',value:'Trabajo'},{name:'Residencia Permanente',value:'Residencia'}))
    .addStringOption(o => o.setName('pais').setDescription('País de origen').setRequired(true)),
  async execute(interaction) {
    const personaje = db.prepare('SELECT * FROM personajes WHERE user_id=?').get(interaction.user.id);
    if (!personaje) return interaction.reply({ content: 'Regístrate con /registrar.', ephemeral: true });

    const tipo = interaction.options.getString('tipo');
    const pais = interaction.options.getString('pais');
    const duracion = tipo === 'Turista' ? '90 días' : tipo === 'Trabajo' ? '1 año' : 'Permanente';
    const condiciones = tipo === 'Turista' ? 'No puede trabajar' : tipo === 'Trabajo' ? 'Permite empleo' : 'Sin restricciones';
    const fecha = new Date().toLocaleDateString('en-US');

    db.prepare('INSERT INTO visas (user_id, tipo, pais_origen, duracion, condiciones, fecha_emision) VALUES (?,?,?,?,?,?)')
      .run(interaction.user.id, tipo, pais, duracion, condiciones, fecha);

    const color = {Turista:0xFFD700, Trabajo:0xFF8C00, Residencia:0x228B22}[tipo];
    await interaction.reply({ embeds: [{ color, title: '🛂 Visa emitida', fields: [
      { name: 'Nombre', value: personaje.nombre },
      { name: 'Tipo', value: tipo }, { name: 'País', value: pais },
      { name: 'Duración', value: duracion }, { name: 'Condiciones', value: condiciones },
      { name: 'Emitida', value: fecha }
    ]}]});
  }
};
