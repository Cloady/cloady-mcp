# Cloady for Claude

Cloady is a cloud platform for deploying applications and databases. This plugin connects Claude to your Cloady account through Cloady's hosted connector, so Claude can look at your workspaces and, when you allow it, change them. The plugin contains only that connection. It adds no programs or scripts to your computer and reads none of your local files.

## Signing in and access levels

The first time Claude uses Cloady, you sign in to Cloady in your browser and choose one of three access levels:

- **Read-only**: view workspaces, applications, deploys, logs, metrics, domains, DNS records and billing status. Claude can still open support tickets and reply in them, accept or decline workspace invitations, change your notification preferences, and ask Cloady's AI questions.
- **Deploy & manage**: everything above, plus deploying, rolling back, restarting, starting, stopping and scaling applications, changing their environment variables, deleting applications with their data, running commands and database queries inside applications, managing domains and DNS records, and registering new domains.
- **Full access**: everything above, plus creating and deleting workspaces, transferring workspace ownership, changing single sign-on and GitHub connections, renewing and transferring domains, changing or revoking API tokens and AI keys, and changing account settings such as your name, password, saved cards and monthly usage limit.

Each action also needs your own role in that workspace. One connection reaches every workspace your account belongs to, so choose the lowest level that fits the task, and use a separate Cloady account to keep a workspace out of reach. Signing in creates an API token named after the app you connect. Revoking that token on cloady.com disconnects it.

## What Claude can change, delete or send

At the level you choose, Claude can:

- **Publish and change deploys**: create applications, deploy new versions, roll back, restart and scale them, and switch an application's branch or repository.
- **Delete**: applications with all their data, custom domains, DNS records, mailboxes and email aliases, environment variables, API tokens, AI keys and whole workspaces. It can also turn off email for a domain, discard uncommitted changes in a development application, and restore a backup over an application's current data. None of these can be undone.
- **Change access and ownership**: transfer a workspace to another member, move applications between workspaces, revoke invitations, and change single sign-on, GitHub connections and API tokens.
- **Run code**: run commands inside an application's running containers, run database queries that read, change or delete data, and use Git in development applications. No tool shows secret variable values or database passwords, but a command runs with everything its container can see.
- **Send messages**: open support tickets and send messages in them. Cloady emails you a receipt for each new ticket. Cloady's AI answers tickets first and can read your account to do so.
- **Use outside AI**: questions to Cloady's AI and model tries are sent to OpenAI or Anthropic. With Deploy & manage or Full access, Cloady's AI can also build and deploy an application you ask it for.

Cloady emails deploy results to workspace members according to their notification settings. Claude can't send workspace invitations or read secret values directly through this connector.

## Costs and payments

- **Payment setup**: cards are added only on cloady.com. With Full access, Claude can choose which of your saved cards pays, or remove one.
- **Possible costs**: deploying or scaling applications beyond the free tier or a free trial, turning on managed backups, moving a workspace to the paid plan, registering, renewing or transferring a domain, turning on a domain's auto-renew, and requesting a dedicated sending IP all cost money. Without a card on file, Cloady refuses these changes.
- **Your go-ahead**: nothing that costs money happens until you agree to the price. Cloady first changes nothing and tells Claude what the change costs, with a confirmation code. Claude asks you, and only if you agree sends the same request again with that code, which works for 30 minutes and only for that change at that price.
- **Payments**: once you agree, a higher monthly price is charged to the card on file for the rest of the month right away, except for very small amounts, which wait for the renewal, and a domain is charged at once. If your bank asks you to confirm a payment, place that order on cloady.com instead.

Claude can't add a card or top up your usage balance. Reading data, support and Cloady's AI are free, and so is the plugin.

## Your data

Requests go to Cloady, and results return to Claude. Results can include account and workspace details, application settings, environment variables (secret values stay hidden), source code from development applications, build and application logs, metrics, database contents, domain and email settings, and support conversations. Some requests reach other services on your behalf: GitHub, container registries, domain registries and DNS resolvers, Cloady's domain registrar, Stripe for payments, the email provider you copy mail from, and OpenAI or Anthropic for AI answers. Cloady keeps service records as its privacy policy describes. Disconnecting doesn't delete your applications, data or backups.

## Links

- [Cloady](https://cloady.com)
- [Documentation](https://cloady.com/docs/mcp)
- [Support](https://cloady.com/support)
- [Privacy policy](https://cloady.com/privacy)
- [Terms of service](https://cloady.com/terms)
