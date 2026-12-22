// Exporta la base configurada en backend/.env sin imprimir datos personales.
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '../.env'), quiet: true });

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'nova_academy',
    dateStrings: true,
    ...(process.env.DB_SSL === 'true' ? { ssl: { rejectUnauthorized: true } } : {})
  });
  try {
    const tables = ['usuarios', 'ciclos', 'estudiantes', 'matriculas', 'pagos', 'comprobantes'];
    const statements = [
      'CREATE DATABASE IF NOT EXISTS `nova_academy` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;',
      'USE `nova_academy`;'
    ];
    await connection.query('START TRANSACTION WITH CONSISTENT SNAPSHOT');
    for (const table of tables) {
      const [schema] = await connection.query('SHOW CREATE TABLE ??', [table]);
      // MariaDB usa esta colación, que TiDB/MySQL no admite.
      statements.push(schema[0]['Create Table'].replaceAll('utf8mb4_uca1400_ai_ci', 'utf8mb4_unicode_ci') + ';');
      const [rows] = await connection.query('SELECT * FROM ??', [table]);
      for (const row of rows) {
        const columns = Object.keys(row);
        statements.push(connection.format('INSERT INTO ?? (??) VALUES (?);', [table, columns, columns.map(column => row[column])]));
      }
      console.log(`${table}: ${rows.length} registros`);
    }
    await connection.commit();
    const directory = path.resolve(__dirname, '../../.deployment');
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'nova-academy.sql'), statements.join('\n\n') + '\n', 'utf8');
    console.log('Copia guardada en .deployment/nova-academy.sql (excluida de Git). Importar únicamente en una base nueva vacía.');
  } finally {
    await connection.end();
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
