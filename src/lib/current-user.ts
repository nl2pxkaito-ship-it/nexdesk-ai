import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserAccess } from "@/lib/user-access";

export async function getCurrentUser() {
  const session = await getServerAuthSession();
  const userId = session?.user?.id;

  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      plan: true,
      accounts: {
        where: { provider: "discord" },
        select: { providerAccountId: true },
      },
    },
  });

  if (!user) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    plan: user.plan,
    ...getUserAccess(user),
  };
}
