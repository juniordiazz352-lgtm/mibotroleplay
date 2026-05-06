const Database = require('better-sqlite3');
const db = new Database('roleplay.db');

function initDB() {
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS personajes (user_id TEXT PRIMARY KEY, nombre TEXT, edad INTEGER, genero TEXT, roblox_username TEXT, roblox_id INTEGER);
    CREATE TABLE IF NOT EXISTS dni_nacional (user_id TEXT PRIMARY KEY, numero_dni TEXT UNIQUE, fecha_emision TEXT, firma TEXT);
    CREATE TABLE IF NOT EXISTS dni_extranjero (user_id TEXT, nacionalidad TEXT, numero_pasaporte TEXT UNIQUE, fecha_emision TEXT, fecha_vencimiento TEXT);
    CREATE TABLE IF NOT EXISTS visas (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT, tipo TEXT, pais_origen TEXT, duracion TEXT, condiciones TEXT, fecha_emision TEXT);
    CREATE TABLE IF NOT EXISTS licencias (user_id TEXT PRIMARY KEY, categorias TEXT, restricciones TEXT, fecha_emision TEXT, fecha_vencimiento TEXT);
    CREATE TABLE IF NOT EXISTS vehiculos (patente TEXT PRIMARY KEY, propietario_id TEXT, marca TEXT, modelo TEXT, color TEXT, año INTEGER, foto_url TEXT);
  `);
}
module.exports = { db, initDB };
