# NanoKVM web app

Live at [kvm.lisowski.dev](https://kvm.lisowski.dev). For what it does and how to use it, see the [main README](../../README.md).

## Development

Needs Node.js 24 and pnpm 12. Run everything in the root of the repository:

```shell
pnpm install
pnpm dev
```

Then open `http://localhost:3001`. Before you push, run `pnpm typecheck && pnpm lint && pnpm test`.

## Structure

The structure is that of [sipeed/NanoKVM-USB](https://github.com/sipeed/NanoKVM-USB), without its desktop apps.

| Folder          |                                                                     |
| --------------- | ------------------------------------------------------------------- |
| `packages/core` | The protocol of the keyboard and mouse chip                         |
| `packages/ui`   | The interface                                                       |
| `apps/browser`  | The web app: serial port access, manifest, icons and service worker |

To take over changes from upstream:

```shell
git fetch https://github.com/sipeed/NanoKVM-USB main
git merge FETCH_HEAD
```

The toolbar, panels and dialogs are our own, so changes to upstream's menus have to be carried over by hand.

## Deployment

Every push to `main` is deployed to [kvm.lisowski.dev](https://kvm.lisowski.dev) from the `Dockerfile` in the root of the repository. To host it elsewhere, use that image or serve `apps/browser/dist/` with any static web server over HTTPS.
