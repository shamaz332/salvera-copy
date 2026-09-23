This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Environment

For the auth, sessions, orders, and the product catalog, set `DATABASE_URL` to your remote MySQL connection string. Stripe is used for payments.

## Database Setup

Run the schema bootstrap once against your MySQL database:

```bash
npm run db:init
```

Then create the first admin account by setting `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env.local`, and run:

```bash
npm run seed:admin
```

That admin account can sign in on `/login` and open the dashboard at `/admin`.

Finally, load the starting product catalog:

```bash
npm run seed:products
```

This inserts the original nine products, matching them by slug — re-running it never
overwrites edits made in the dashboard. From there, products are created, edited, and
deleted at `/admin`; photos uploaded there are stored in the `product_images` table and
served by `/api/product-image/[id]`, so nothing is written to `public/`.

Because the catalog now comes from MySQL, `DATABASE_URL` must be reachable at build time
as well as at runtime — the collection pages are prerendered from it.

## Email Setup

Password reset codes are sent through SMTP. Add these environment variables before using the reset flow:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASSWORD`
- `SMTP_FROM` (optional, defaults to `SMTP_USER`)
- `SMTP_SECURE` (`true` or `false`)

If you are using Hostinger mail, connect these values to your mailbox credentials and keep the transport restricted to your production domain.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
