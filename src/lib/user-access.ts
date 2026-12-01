type AccessAccount = {
  providerAccountId: string;
};

type UserAccessRecord = {
  role: string;
  plan: string;
  accounts: AccessAccount[];
};

function readDiscordIds(variable: string) {
  const ids = (process.env[variable] ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  if (ids.some((id) => !/^\d+$/.test(id))) {
    throw new Error(`${variable} must be a comma-separated list of Discord user IDs.`);
  }

  return new Set(ids);
}

const adminDiscordIds = readDiscordIds("DISCORD_ADMIN_IDS");
const ownerDiscordIds = readDiscordIds("DISCORD_OWNER_IDS");

export function getUserAccess(user: UserAccessRecord) {
  const isOwner = user.accounts.some((account) =>
    ownerDiscordIds.has(account.providerAccountId)
  );
  const isAdmin =
    isOwner ||
    user.role === "ADMIN" ||
    user.accounts.some((account) => adminDiscordIds.has(account.providerAccountId));

  return {
    isOwner,
    isAdmin,
    isPremium: isAdmin || user.plan === "PREMIUM",
  };
}
