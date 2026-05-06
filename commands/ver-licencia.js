const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const { db } = require('../database');
const { createCanvas, loadImage } = require('canvas');
const axios = require('axios');

module.exports = {
  data: new SlashCommandBuilder().setName('ver-licencia').setDescription('Muestra tu licencia'),
  async execute(interaction) {
    const personaje = db.prepare('SELECT * FROM personajes WHERE user_id=?').get(interaction.user.id);
    if (!personaje) return interaction.reply({content:'Regístrate.', ephemeral:true});
    const lic = db.prepare('SELECT * FROM licencias WHERE user_id=?').get(interaction.user.id);
    if (!lic) return interaction.reply({content:'No tienes licencia.', ephemeral:true});

    const canvas = createCanvas(600,380);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle='#FFF'; ctx.fillRect(0,0,600,380);
    ctx.fillStyle='#B22222'; ctx.fillRect(0,0,600,70);
    ctx.fillStyle='#FFF'; ctx.font='32px Arial'; ctx.fillText('FLORIDA DRIVER LICENSE',20,50);
    if(personaje.roblox_id){
      try{
        const resp=await axios.get(`https://www.roblox.com/headshot-thumbnail/image?userId=${personaje.roblox_id}&width=420&height=420&format=png`,{responseType:'arraybuffer'});
        const img=await loadImage(Buffer.from(resp.data));
        ctx.drawImage(img,420,90,140,140);
      }catch(e){}
    }
    ctx.fillStyle='#000'; ctx.font='22px Arial';
    let y=100;
    ctx.fillText(`Name: ${personaje.nombre}`,20,y);y+=28;
    ctx.fillText(`DL Number: ${personaje.user_id.slice(0,8)}`,20,y);y+=28;
    ctx.fillText(`Class: ${lic.categorias}`,20,y);y+=28;
    ctx.fillText(`Restrictions: ${lic.restricciones}`,20,y);y+=28;
    ctx.fillText(`Issued: ${lic.fecha_emision}`,20,y);y+=28;
    ctx.fillText(`Expires: ${lic.fecha_vencimiento}`,20,y);

    const buffer = canvas.toBuffer('image/png');
    const attachment = new AttachmentBuilder(buffer,{name:'licencia.png'});
    await interaction.reply({embeds:[{color:0xB22222,title:'Tu Licencia',image:{url:'attachment://licencia.png'}}],files:[attachment]});
  }
};
