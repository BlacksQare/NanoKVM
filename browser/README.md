# NanoKVM web app

Live at [kvm.lisowski.dev](https://kvm.lisowski.dev). For what it does and how to use it, see the [main README](../README.md).

## Development

Needs Node.js 24 and pnpm.

```shell
cd browser
pnpm install
pnpm dev
```

Then open `http://localhost:3001`.

| Command | |
| --- | --- |
| `pnpm build` | Check the types and build to `dist/` |
| `pnpm preview` | Serve the build, including the service worker |
| `pnpm lint` | Run ESLint |
| `pnpm format` | Format with Prettier |

## Deployment

Every push to `main` is deployed to [kvm.lisowski.dev](https://kvm.lisowski.dev) from the `Dockerfile` in the root of the repository. To host it elsewhere, use that image or serve `dist/` with any static web server over HTTPS.
