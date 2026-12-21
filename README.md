# star-brand-pricelist

This is a [Next.js](https://nextjs.org) project bootstrapped with [v0](https://v0.app).

## Built with v0

This repository is linked to a [v0](https://v0.app) project. You can continue developing by visiting the link below -- start new chats to make changes, and v0 will push commits directly to this repo. Every merge to `main` will automatically deploy.

[Continue working on v0 →](https://v0.app/chat/projects/prj_aFf3mFEML0KMTgH10V1N2dSoA43Z)

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Learn More

To learn more, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [v0 Documentation](https://v0.app/docs) - learn about v0 and how to use it.

## Supabase updates for list access, Both lists and bulk clients

This version adds: list chips + a combined **Both lists** search on the Pages screen,
per-client (View Only) price-list access, and bulk client account creation with
generated passwords. Two one-time backend steps are needed in the Supabase project
(`omhvzowwxzokwrofnceh.supabase.co`):

1. **Database** - open Supabase Dashboard -> SQL editor and run
   `supabase/migrations/20261221_viewer_list_access.sql`.
   It adds `profiles.list_ids`, gives existing View Only accounts the list in use,
   and restricts View Only accounts to the price lists ticked for them.
2. **Edge function** - open Edge Functions -> `admin-users`, replace its code with
   `supabase/functions/admin-users/index.ts`, and Deploy. It accepts `list_ids` on
   `create` / `update` and adds the `bulk_create` action used by
   "Bulk create clients". Keep the existing `SETUP_CODE` secret.

Until step 2 is done, "Bulk create clients" cannot create accounts; until step 1 is
done, View Only accounts still see the list marked "in use".
