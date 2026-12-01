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
      image: true,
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
    image: user.image,
    role: user.role,
    plan: user.plan,
    ...getUserAccess(user),
  };
}

export function getProfileImageUrl(image: string | null) {
  return image?.startsWith("neon-avatar:profile-avatars/") ? "/api/profile/avatar" : image;
}
