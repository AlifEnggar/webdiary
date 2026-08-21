const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDB() {
    const passwords = ['', 'root', 'flyenv', 'admin'];
    let connection;
    let foundPass = '';

    for (const pwd of passwords) {
        try {
            connection = await mysql.createConnection({
                host: 'localhost',
                user: 'root',
                password: pwd
            });
            console.log(`Connected to MySQL with password: "${pwd}"`);
            foundPass = pwd;
            break;
        } catch (err) {
            if (err.code !== 'ER_ACCESS_DENIED_ERROR') {
                console.error('Unexpected connection error:', err.message);
                process.exit(1);
            }
        }
    }

    if (!connection) {
        console.error('Failed to connect to MySQL with common passwords.');
        process.exit(1);
    }

    try {
        await connection.query('CREATE DATABASE IF NOT EXISTS lumina_diary');
        await connection.query('USE lumina_diary');
        
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nama VARCHAR(100) NOT NULL,
                email VARCHAR(150) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB
        `);

        await connection.query(`
            CREATE TABLE IF NOT EXISTS entries (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                judul VARCHAR(255) NOT NULL,
                isi TEXT NOT NULL,
                mood VARCHAR(50),
                tanggal DATE NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB
        `);

        console.log('Database and tables initialized successfully.');
        console.log(`PLEASE SET DB_PASS="${foundPass}" in your .env file.`);
        await connection.end();
    } catch (err) {
        console.error('Failed to initialize database tables:', err.message);
        process.exit(1);
    }
}

initDB();
