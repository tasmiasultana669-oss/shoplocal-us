import { prisma } from "../src/db/prisma";

// Usage: npm run make-admin -- you@example.com
// Gives an existing account admin access. There's deliberately no button for
// this in the app: only someone with access to the server can create admins.
async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) {
    console.error("Please add an email, for example: npm run make-admin -- you@example.com");
    process.exit(1);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error(`No account found for ${email}. Sign up in the store first.`);
    process.exit(1);
  }

  await prisma.user.update({ where: { email }, data: { role: "ADMIN" } });
  console.log(`✅ ${user.name} (${email}) is now an admin. Log out and back in to see the Admin link.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
