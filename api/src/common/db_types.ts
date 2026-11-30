import 'dotenv/config'; // run `npm i dotenv` if it isn't installed

// Postgres has no "datetime" type. SQLite (local) has no "timestamptz".
export const DATE_TYPE =
  process.env.DB_TYPE === 'postgres' ? 'timestamptz' : 'datetime';