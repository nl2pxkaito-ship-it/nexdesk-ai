# NexDesk AI Roblox Studio Plugin

The plugin is reserved for Premium and Admin accounts. It sends prompts to the signed-in NexDesk account and asks Gemini to build Roblox maps, buildings, interfaces, and multi-service gameplay systems with Luau scripts. Generated projects can contain up to 150 validated instances and scripts. Scripts are inserted as source; the plugin never starts Play/Test or executes them.

## Creator Store description

NexDesk AI — Roblox Builder helps you create content directly in Roblox Studio from a simple description. Generate interfaces with buttons and text boxes, add objects to your game, and create Luau scripts for you to review.

Connect the plugin to your NexDesk account with your server URL and plugin token. Generated objects are added without deleting existing content, and scripts are never executed automatically. Premium or Admin access to NexDesk is required.

Premium is requested manually at `nexdeskai.support@gmail.com`: 1 € per month for 6 months (6 € total), then lifetime access after the owner confirms the payments. The owner grants Premium in `/dashboard/users`.

## Configure NexDesk

1. Create a Gemini API key in Google AI Studio. Gemini's free quota and model availability are subject to Google's current terms and limits.
2. Add the key to the server environment, not to the plugin:

   ```env
   GEMINI_API_KEY=your-key
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```

3. Restart NexDesk (`npm run dev` for local development).
4. Sign in to an eligible Premium or Admin NexDesk account, open **Dashboard > Plugin**, and create a Roblox plugin token. Copy it; it is shown only once.

## Install in Roblox Studio

1. In NexDesk, open **Dashboard > Plugin** and download `NexDeskAI.lua`.
2. Open a place in Roblox Studio and create a temporary `Script` in `ServerStorage`.
3. Copy the contents of the downloaded file into the temporary script.
4. Select that script, then choose **Plugins > Save as Local Plugin**.
5. Delete the temporary script. The **NexDesk AI** button appears in the Plugins toolbar.
6. Open the plugin panel. For local development, set the server URL to `http://localhost:3000`; use your deployed HTTPS URL for a hosted NexDesk server. Paste the token from Dashboard > Plugin.
7. If Studio requests permission for network access, allow it. For local projects, enable HTTP requests under **Game Settings > Security** if Studio requires it.
8. Choose a default service, enter a description, and click **Créer dans Roblox Studio**. The generator can distribute root objects across supported services in one project: maps in `Workspace`, server scripts in `ServerScriptService`, templates in `ServerStorage`, shared modules/remotes in `ReplicatedStorage`, interfaces in `StarterGui`, and client scripts in `StarterPlayerScripts`. Press **Play** to preview and test the result. Inspect generated scripts before publishing; the plugin inserts them but never executes them.

For a one-click install from Roblox Studio, publish the plugin to the Roblox Creator Store first, then set `ROBLOX_CREATOR_STORE_URL` on the NexDesk server to the published asset URL and restart the app.

Use `Workspace` for 3D objects and `ServerScriptService` for server scripts. The plugin adds new objects only; it does not delete or overwrite existing ones. Generated scripts should be reviewed before publishing.
