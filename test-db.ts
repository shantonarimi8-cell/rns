import { db } from "./src/prisma/db";

async function main() {
  const users = await db.orm.public.User.all();

  console.log("Database connection successful!");
  console.log(users);
}

main();