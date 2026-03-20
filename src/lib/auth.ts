import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserSession,
} from "amazon-cognito-identity-js";

const poolData = {
  UserPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID!,
  ClientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID!,
};

export function getUserPool() {
  return new CognitoUserPool(poolData);
}

export function signIn(
  email: string,
  password: string
): Promise<CognitoUserSession> {
  const pool = getUserPool();
  const user = new CognitoUser({ Username: email, Pool: pool });
  const authDetails = new AuthenticationDetails({
    Username: email,
    Password: password,
  });

  return new Promise((resolve, reject) => {
    user.authenticateUser(authDetails, {
      onSuccess: resolve,
      onFailure: reject,
      newPasswordRequired: (userAttributes) => {
        delete userAttributes.email_verified;
        delete userAttributes.email;
        user.completeNewPasswordChallenge(password, userAttributes, {
          onSuccess: resolve,
          onFailure: reject,
        });
      },
    });
  });
}

export function getCurrentSession(): Promise<CognitoUserSession | null> {
  const pool = getUserPool();
  const user = pool.getCurrentUser();
  if (!user) return Promise.resolve(null);

  return new Promise((resolve) => {
    user.getSession(
      (err: Error | null, session: CognitoUserSession | null) => {
        if (err || !session?.isValid()) {
          resolve(null);
        } else {
          resolve(session);
        }
      }
    );
  });
}

export function signOut() {
  const pool = getUserPool();
  const user = pool.getCurrentUser();
  user?.signOut();
}

export function getIdToken(): Promise<string | null> {
  return getCurrentSession().then(
    (session) => session?.getIdToken().getJwtToken() ?? null
  );
}
