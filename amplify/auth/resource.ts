import { defineAuth } from '@aws-amplify/backend';

const auth = defineAuth({
  loginWith: {
    email: true,
  },
  userAttributes: {
    email: {
      required: true,
    },
  },
});

export default auth;
