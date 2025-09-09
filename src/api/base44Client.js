import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client without authentication requirement
export const base44 = createClient({
  appId: "688cab2276406004bc5d16ea", 
  requiresAuth: false // Remove authentication requirement for initial app run
});
