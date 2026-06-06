import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';

import { loadAsyncStorage } from '@aws-amplify/react-native';
import { Amplify } from 'aws-amplify';
import { cognitoUserPoolsTokenProvider } from 'aws-amplify/auth/cognito';

// Amplify Gen 2 configuration
// - Backend is defined with `defineAuth` (in your amplify backend code).
// - Run `npx ampx sandbox` (or equivalent) to generate `amplify_outputs.json` at the project root.
// - This file is safe to commit (contains no secrets).
// - Configure must happen as early as possible, before any auth calls.

let outputs: Record<string, any> = {};

try {
  // Use require so we don't hard-fail at build/type time if the file hasn't been generated yet.
  outputs = require('../../amplify_outputs.json');
} catch {
  console.warn(
    '[Amplify Gen 2] amplify_outputs.json not found.\n' +
      '  → Run `npx ampx sandbox` from your Amplify backend directory (or copy the generated outputs here).\n' +
      '  → Auth flows will show friendly errors until the outputs file is present at the project root.'
  );
}

// Set RN-specific secure storage for tokens/sessions BEFORE configure.
// loadAsyncStorage() returns the @react-native-async-storage/async-storage instance
// (it implements the KeyValueStorageInterface from @aws-amplify/core).
cognitoUserPoolsTokenProvider.setKeyValueStorage(loadAsyncStorage());

// Configure using the Gen 2 outputs (contains userPoolId, clientId, region, etc. under `auth`).
Amplify.configure(outputs);

export const isAmplifyConfigured = () => {
  // Gen 2 outputs put auth config under `auth` (or legacy `Auth`).
  return !!(
    outputs &&
    (outputs.auth || outputs.Auth || outputs.aws_user_pools_id)
  );
};

export { outputs };
