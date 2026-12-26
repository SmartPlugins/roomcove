# Deploying n8n on Northflank (shelved)

Not in use yet. The current plan is the n8n Cloud 14-day trial, with the workflow imported by hand. Keep this for later if a self-hosted n8n is needed.

The Northflank screens were not checked when this was written. Adjust any step that does not match.

## Setup prompt

```text
Deploy n8n on Northflank for a short demo, with a Postgres database so workflows survive restarts.

1. Create a project (for example "roomcove-n8n").
2. Add a PostgreSQL addon in the same project. Note its internal host, port, database name, user and password.
3. Add a Combined Service (or deployment) using the public Docker image n8nio/n8n, exposed on port 5678 with a public HTTPS domain.
4. Set these environment variables on the service:
   - N8N_HOST = the public domain (without https://)
   - N8N_PROTOCOL = https
   - N8N_PORT = 5678
   - WEBHOOK_URL = https://<public domain>/
   - N8N_ENCRYPTION_KEY = a long random string (generate one and keep it; losing it breaks saved credentials)
   - DB_TYPE = postgresdb
   - DB_POSTGRESDB_HOST, DB_POSTGRESDB_PORT, DB_POSTGRESDB_DATABASE, DB_POSTGRESDB_USER, DB_POSTGRESDB_PASSWORD = from the Postgres addon
   - GENERIC_TIMEZONE = Europe/London (or your timezone)
5. Deploy, then open the public domain and create the owner account.
6. Confirm the instance is always on (not sleeping), since webhooks must answer when the app calls them.
7. Add two n8n variables under Settings > Variables: IMAGE_MODEL_URL and IMAGE_MODEL_KEY (your image model), plus N8N_WEBHOOK_SECRET (any random string, the same value you give the web app).

Then send me the public domain only. Don't paste passwords or the encryption key here.
```

## After it is running

- `workflows/.env.local`: set `N8N_BASE_URL` to the public domain, and `N8N_API_KEY` to a key from n8n's settings.
- `web/.env.local`: set `N8N_REDESIGN_WEBHOOK_URL` to `https://<domain>/webhook/room-image` and `N8N_WEBHOOK_SECRET` to the same secret as in n8n.

## Notes

- Free tiers can pause or limit services. Check the instance stays up for the demo window.
- The API key is only needed for `workflows/push.mjs`. The web app calls the webhook with no key.
- Keep the encryption key and passwords out of the repo and out of chat.
