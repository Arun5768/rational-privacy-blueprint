# Rational Privacy Blueprint

An independent, open-source educational tool for designing privacy boundaries before implementing a blockchain application.

**Created and maintained by [Arun Pratap Singh Chandel](https://github.com/Arun5768).**

[Live application](https://rational-privacy-blueprint.arunchandel1780.workers.dev) · [Report a bug](https://github.com/Arun5768/rational-privacy-blueprint/issues) · [Propose an example](https://github.com/Arun5768/rational-privacy-blueprint/issues/new/choose)

![Rational Privacy Blueprint](public/og.png)

## The problem

Teams often begin with a chain, contract, or database and only later decide which personal information should have been exposed. Rational Privacy Blueprint reverses that order. A user defines the fact someone needs to prove, classifies each data field, runs basic boundary checks, and exports a reviewable Markdown specification.

## What works

- Three-step workflow: define, classify, and review.
- Example blueprints for credentials, NGO eligibility, and workplace compliance.
- Private / selectively disclosed / public data classification.
- Sensitive-field flags and automatic conflict checks.
- Downloadable and copyable Markdown output.
- Device-local draft persistence with no account or server storage.
- Responsive and keyboard-friendly interface.
- Direct links to official Midnight documentation and community resources.

## Honest scope

This version is a privacy-design aid. It does **not** deploy a Midnight contract, generate a zero-knowledge proof, provide legal advice, or perform a security audit. It is not affiliated with or endorsed by the Midnight Foundation.

## Local development

```bash
npm install
npm run dev
```

## Technical structure

- React 19 application using the Next.js-compatible vinext App Router.
- Cloudflare Workers runtime and static-asset delivery.
- Browser-only draft persistence through `localStorage`.
- No database, analytics tracker, authentication layer, or collection of user data.
- Rendered-output test covering the product headline, metadata, and platform-independent copy.

## Validation

```bash
npm test
```

## Deployment

The application is configured for Cloudflare Workers using Cloudflare's native vinext adapter.

```bash
npm run deploy
```

The deployment workflow in `.github/workflows/deploy.yml` can also publish changes from `main` after the repository is configured with a `CLOUDFLARE_API_TOKEN` secret.

## Contributing

Useful contributions include realistic privacy-blueprint examples, clearer educational copy, accessibility fixes, and verified links to official learning material. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Please do not submit speculative protocol claims or represent this project as an official Midnight product.

## Roadmap

- Add community-reviewed blueprint examples.
- Map exported claims to relevant Compact learning exercises.
- Publish a workshop facilitator guide.
- Add a real Compact reference implementation only after it compiles and passes documented tests.

## Sources

- [Midnight developer documentation](https://docs.midnight.network/)
- [Midnight tutorials](https://docs.midnight.network/develop/tutorial/)
- [Nightforce community program](https://midnight.network/nightforce)

## License

MIT © Arun Pratap Singh Chandel
