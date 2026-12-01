# 🚀 NexDesk AI

The ultimate AI workspace for developers, creators, and teams.

![NexDesk AI](https://img.shields.io/badge/Next.js-15-black)
![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![License](https://img.shields.io/badge/License-MIT-green)

##  Features

- 🤖 **AI Chat** — Gemini-powered coding help with complete code, explanations, and copyable/downloadable source code blocks
- 🎨 **AI Image Generator** — Create and download images with Safe mode or Premium Uncensored mode; Gemini's safety filters remain active
- 💻 **Multi-language coding** — Generate projects in Lua, Python, JavaScript, HTML, C++, and more
- 🔒 **AI modes** — NexDeskAI Safe for everyone; a more direct NexDeskAI Uncensored mode for Premium, with safety protections in both
- 🎟️ **Support tickets** — Set ticket priority, notify support admins in-app, and manage requests
-  **Dashboard** — Beautiful analytics and workspace management
- 🔐 **Authentication** — Google, GitHub, Discord, and email
-  **Dark Mode** — Stunning glassmorphism design
- 📱 **Responsive** — Perfect on desktop, tablet, and mobile

##  Tech Stack

- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS + shadcn/ui
- Framer Motion
- Prisma + PostgreSQL
- NextAuth
- Zustand
- Lucide React

## 🚀 Getting Started

```bash
# Clone the repository
git clone https://github.com/yourusername/nexdesk-ai.git
cd nexdesk-ai

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your values

# Set up database
npx prisma generate
npx prisma db push

# Run development server
npm run dev

```

Before deploying schema updates, run `npx prisma db push` against the intended database using a direct (non-pooled) connection.

### Discord support administrators

Set `DISCORD_ADMIN_IDS` in `.env.local` to a comma-separated list of Discord user IDs:

```env
DISCORD_ADMIN_IDS=123456789012345678,987654321098765432
```

Enable Developer Mode in Discord, then right-click each support member and choose **Copy User ID**. Restart the development server after changing this variable. Only those Discord accounts can view all support tickets and respond as staff.

### Owner access management

Set `DISCORD_OWNER_IDS` in `.env` to only your own Discord user ID:

```env
DISCORD_OWNER_IDS=YOUR_DISCORD_USER_ID
```

Enable Discord Developer Mode, right-click your account, and choose **Copy User ID**. Only this owner account can open `/dashboard/users` and grant or remove `ADMIN` and `PREMIUM` access. Support admins listed in `DISCORD_ADMIN_IDS` cannot grant roles. Premium is manual: contact `nexdeskai.support@gmail.com`, pay 1 € per month for 6 months (6 € total), then the owner grants lifetime Premium after verifying payment.

### AI chat, image generation, and profile photos

AI Chat uses the server-side `GEMINI_API_KEY` and optional `GEMINI_MODEL` environment variables. It helps with legitimate coding, including Roblox projects the user owns; it does not generate cheats, exploits, backdoors, or credential theft.

The image generator uses the same server-side `GEMINI_API_KEY` and optionally `GEMINI_IMAGE_MODEL` (defaults to `gemini-nano-banana-2.1`). Safe mode requests family-friendly images; Premium Uncensored mode permits more mature artistic themes, but Gemini's safety filters remain active and explicit sexual images are not supported. Generated images are returned to the browser for download and are not saved to the account.

Profile photos can be uploaded as JPEG, PNG, or WebP files up to 2 MB. The private `profile-avatars` bucket is declared in `neon.ts`; run `neon deploy` against the intended Neon branch to provision it. Photos are served through an authenticated app route rather than public bucket URLs. For Vercel, add `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, and `AWS_REGION` to the Production environment using the values for that Neon branch. Keep these values private and never commit them.

### Roblox Studio plugin

Premium and Admin accounts see **Dashboard > Plugin**, where they can download the installer and create their connection token. The direct Creator Store button appears after publishing the plugin and setting `ROBLOX_CREATOR_STORE_URL` to its Roblox listing URL. Configure `GEMINI_API_KEY` on the server; never put the Gemini API key in Roblox Studio. See [`roblox-plugin/README.md`](./roblox-plugin/README.md) for details.