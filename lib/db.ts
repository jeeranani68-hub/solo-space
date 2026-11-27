import mysql from 'mysql2/promise';

export async function query({ query, values = [] }: { query: string; values?: any[] }) {
  const dbconnection = await mysql.createConnection({
    host: 'localhost',
    database: 'solo_space_db',
    user: 'root',
    password: '', // ค่าเริ่มต้นของ XAMPP คือว่างไว้
  });

  try {
    const [results] = await dbconnection.execute(query, values);
    await dbconnection.end();
    return results;
  } catch (error: any) {
    throw new Error(error.message);
  }
}