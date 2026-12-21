import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function createMockSupabase(): SupabaseClient {
  const unconfigured = {
    message: "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
  };
  const emptyResult = { data: null, error: unconfigured };
  const listResult = { data: [], error: unconfigured };

  const createQueryBuilder = () => {
    const builder: Record<string, unknown> = {
      then: (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) =>
        Promise.resolve(listResult).then(resolve, reject),
    };
    return new Proxy(builder, {
      get(target, prop) {
        if (prop in target) return target[prop as string];
        return () => new Proxy(builder, this);
      },
    });
  };

  return {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      getUser: async () => ({ data: { user: null }, error: null }),
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
      refreshSession: async () => ({ data: { session: null, user: null }, error: unconfigured }),
      signInWithPassword: async () => ({ data: { session: null, user: null }, error: unconfigured }),
      signUp: async () => ({ data: { session: null, user: null }, error: unconfigured }),
      signOut: async () => ({ error: null }),
      updateUser: async () => ({ data: { user: null }, error: unconfigured }),
      resetPasswordForEmail: async () => ({ data: {}, error: unconfigured }),
      mfa: {
        listFactors: async () => ({ data: { all: [], totp: [], phone: [] }, error: null }),
        getAuthenticatorAssuranceLevel: async () => ({
          data: { currentLevel: null, nextLevel: null, currentAuthenticationMethods: [] },
          error: null,
        }),
        enroll: async () => emptyResult,
        challengeAndVerify: async () => emptyResult,
        unenroll: async () => emptyResult,
      },
    },
    rpc: () => createQueryBuilder(),
    from: () => createQueryBuilder(),
    storage: {
      from: () => ({
        uploadToSignedUrl: async () => emptyResult,
        upload: async () => emptyResult,
        createSignedUrl: async () => emptyResult,
        getPublicUrl: () => ({ data: { publicUrl: "" } }),
        remove: async () => listResult,
      }),
    },
  } as unknown as SupabaseClient;
}

// Clientul folosit în browser.
export const supabase: SupabaseClient =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : createMockSupabase();

