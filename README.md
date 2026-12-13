# Folioleaf

Folioleaf is a personal study notebook built with Next.js, React and TypeScript. Organize handwritten-style notes into chapters and topics, attach screenshots and code, and practice recall with a revision deck drawn from your current filters.

[Open the notebook](https://folioleaf.vercel.app)

## Run locally

Use Node.js 22.12 or later and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production build, run `npm run build`, then `npm start`.

## Where notes live

Guests can use the notebook on one device. With Google sign-in enabled, signed-in users save their notebook to Supabase Postgres and screenshots to a private Storage bucket. Opening the signed-in notebook on another device loads the last saved version. Concurrent writes use a revision check. If a second device has saved first, reload before retrying.

After signing in, choose **Import this browser’s notebook** to copy guest notes, chapters, and attachments to the current account. The local guest notebook stays on the device. Signing out returns to the guest notebook.

## Configure cloud accounts

1. Create a Supabase project and apply [the database migration](supabase/migrations/001_private_notebooks.sql). It creates the notebook table, private screenshot bucket, and owner-only access policies.
2. Enable the Google provider in Supabase Auth. Register its callback URL with a Google **Web application** OAuth client. Enter the client ID and secret in the Supabase provider settings.
3. Set the Supabase Auth site URL to your production origin. Add the local development origin to the redirect allowlist if needed.
4. Copy `.env.example` to `.env.local` and enter the project URL and **publishable key**. Set those two variables in your deployment environment and rebuild. The Google client secret belongs only in the provider configuration.

The local guest notebook works without Supabase configuration.

## Project structure

- `src/app/` contains the App Router entry points and notebook styles.
- `src/components/` contains the notebook workspace, sidebar, note editor, reader and revision view.
- `src/notebook/` contains the domain types, sample notebook, browser persistence and cloud storage.
- `public/` contains the notebook illustration and the self-hosted Kalam handwriting font.

## Contributing

Issues and pull requests are welcome. Run `npm run typecheck`, `npm run format:check` and `npm run build` before submitting changes.

## License

The application is distributed under the [MIT License](LICENSE). The bundled Kalam font is distributed under the [SIL Open Font License 1.1](public/fonts/OFL.txt).
