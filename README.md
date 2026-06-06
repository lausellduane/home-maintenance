# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Authentication (AWS Amplify Gen 2 + Cognito)

This app uses **Amplify Gen 2** (with Amazon Cognito under the hood) for authentication, with a fully custom UI (no Authenticator component).

The client code uses the standard `aws-amplify/auth` APIs (`signIn`, `signUp`, `confirmSignUp`, etc.) which work the same for custom UIs in Gen 2.

### 1. Define your Auth backend (Gen 2)

In your Amplify backend project (usually an `amplify/` folder or separate package):

```ts
// amplify/auth/resource.ts
import { defineAuth } from '@aws-amplify/backend';

export const auth = defineAuth({
  loginWith: {
    email: true,
    // phone: true, // optional
  },
  // Add multifactor, passwordless, social providers, etc. here as needed
});
```

### 2. Generate `amplify_outputs.json`

From the directory containing your Amplify backend definition:

```bash
npx ampx sandbox
# or for a one-off / CI:
# npx ampx generate outputs --format json --out-dir ./path/to/this-expo-app
```

This generates `amplify_outputs.json` at the **root of this Expo app** (the file is safe to commit — it only contains public identifiers like user pool ID/client ID/region).

If your backend lives elsewhere, copy the generated JSON to the root of `home-maintenance/`.

### 3. Native modules (required)

Amplify Gen 2 on React Native/Expo still requires native modules:

```bash
npx expo prebuild
```

Run the app on a simulator/device (not plain Expo Go):

```bash
npx expo run:ios
# or
npx expo run:android
```

### 4. Auth flow implemented

- Login (`/(auth)/login`)
- Sign up (`/(auth)/signup`) → navigates to email verification when required
- Confirm sign up / resend code (`/(auth)/confirm-signup`)
- Forgot password + confirm reset (`/(auth)/forgot-password`)
- Protected routes via `AuthProvider` + root `index.tsx` auth gate (loading → redirect)
- Sign out available on the placeholder main screen (`/(main)`)

All flows correctly handle the `nextStep` responses returned by Gen 2 / Cognito (CONFIRM_SIGN_UP, RESET_PASSWORD, MFA challenges, etc.).

See:
- `src/lib/amplify.ts` — early configuration + RN storage adapter
- `src/hooks/useAuth.tsx` — context + all auth methods + error mapping

### 5. Next steps / customization

- Replace `src/app/(main)/index.tsx` (and add a proper `_layout.tsx` with tabs if desired) with your real home/main app UI.
- Extend sign-up to collect additional `userAttributes`.
- Add MFA / TOTP / passwordless / external providers by updating your `defineAuth` backend + handling extra `nextStep` cases in the UI.
- Use `fetchAuthSession()` (already exposed via the hook) when calling other AWS services or AppSync/GraphQL from Gen 2.
- For production: generate outputs from your deployed sandbox/stack and include the JSON in the build.

**Note on old .env vars**: The previous `EXPO_PUBLIC_COGNITO_*` variables are no longer used. You can remove them from `.env`.


## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
