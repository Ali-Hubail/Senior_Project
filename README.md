# KFUPM Community

## Table of Contents

- [Get started](#get-started)
- [Apps & Packages](#apps-and-packages)
- [References](#references)
- [Workflow](#workflow)
- [Branching](#branching)
- [Useful Links](#useful-links)

## Get started

1. **Use Node LTS Version** & **bun v1.1.43**.
2. Clone the project

   ```bash
   git clone https://github.com/Ali-Hubail/Senior_Project.git
   ```

3. Install dependencies using Bun.

4. Start the app using expo from the main directory

   `bun start expo`

   To remove the cache and start fresh, use the following command:

   `bun start expo`

   `bun run web`

   `bun run server`

   `bun run dev` To run all in one time.

### Apps and Packages

- `web`: a [Next.js](https://nextjs.org/) app
- `mobile`: an [Expo](https://expo.dev/) app
- `@repo/ui`: a stub React component library that can be shared for `web` and any other compatible app
- `@repo/eslint-config`: `eslint` configurations (includes `eslint-config-next` and `eslint-config-prettier`)
- `@repo/typescript-config`: `tsconfig.json`s used throughout the monorepo
- `@repo/server`: contains server logic and routers and authentication.
- `@repo/db`: contains db schema and db client.

Each package/app is 100% [TypeScript](https://www.typescriptlang.org/).

## References

- [Drizzle](https://orm.drizzle.team/)
- [Figma](https://www.figma.com/design/fSGkIRbn7ducgMrS701RyW/The-final-design?m=auto&t=cWhz7lSFG8cSuHOE-6)
- [Expo](https://docs.expo.dev/)
- [React Native](https://reactnative.dev/docs/getting-started)
- [NativeWind](https://www.nativewind.dev/v4/overview/)
- [Testing Next.js Apps](https://nextjs.org/docs/app/building-your-application/testing/cypress)
- [Testing Expo Apps](https://callstack.github.io/react-native-testing-library/)
- [Supabase](https://supabase.com/)
- [Zustand](https://zustand-demo.pmnd.rs/)
- [React Query](https://tanstack.com/query/latest/docs/framework/react/react-native)
- [React Native Reusable](https://rnr-docs.vercel.app/getting-started/introduction/)
- [Shadcn](https://ui.shadcn.com/)
- [tRPC](https://trpc.io/)

## Workflow

- Each feature should be developed in a separate branch
- Each feature should have some tests before merging to the main branch
- Try to make commits descriptive and concise.
- Try to make commits atomic.
- Each PR should have a breif description of which feature is being added or fixed, changed files, issue number if available.
- After submitting a PR, assign [@Ali-Hubail](https://github.com/Ali-Hubail) & [@Mo-Darwish](https://github.com/Mo-Darwish) as reviewers.

## Branching

- Branches should be named in the following format: `type/feature-web|app|server-description`.
- Type Includes: `feat`, `fix`, `refactor`, `docs`, `chore`, `test`.
- Example: `feat/login-app-form`, `refactor/clubs-web-fetchInfo`.

## Useful Links

Learn more about the power of Turborepo:

- [Tasks](https://turbo.build/repo/docs/core-concepts/monorepos/running-tasks)
- [Caching](https://turbo.build/repo/docs/core-concepts/caching)
- [Remote Caching](https://turbo.build/repo/docs/core-concepts/remote-caching)
- [Filtering](https://turbo.build/repo/docs/core-concepts/monorepos/filtering)
- [Configuration Options](https://turbo.build/repo/docs/reference/configuration)
- [CLI Usage](https://turbo.build/repo/docs/reference/command-line-reference)
