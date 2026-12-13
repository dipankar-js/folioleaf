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

Notes, stars and screenshot attachments stay in local storage for the current browser profile and site origin. The production site reads the same storage key as the original Folioleaf release. A local development server and the production domain each have their own notebook. Clearing site data removes the saved notebook.

## Project structure

- `src/app/` contains the App Router entry points and notebook styles.
- `src/components/` contains the notebook workspace, sidebar, note editor, reader and revision view.
- `src/notebook/` contains the domain types, sample notebook and browser persistence.
- `public/` contains the notebook illustration and the self-hosted Kalam handwriting font.

## Contributing

Issues and pull requests are welcome. Run `npm run typecheck`, `npm run format:check` and `npm run build` before submitting changes.

## License

The application is distributed under the [MIT License](LICENSE). The bundled Kalam font is distributed under the [SIL Open Font License 1.1](public/fonts/OFL.txt).
