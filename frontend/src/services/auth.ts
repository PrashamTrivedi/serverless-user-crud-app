import { Amplify, Auth } from 'aws-amplify';
import { AuthTokens } from '../types';

export const configureAmplify = (userPoolId: string, userPoolClientId: string, region: string = 'us-east-1') => {
  Amplify.configure({
    Auth: {
      region,
      userPoolId,
      userPoolWebClientId: userPoolClientId,
      authenticationFlowType: 'USER_PASSWORD_AUTH',
    },
  });
};

export const signUp = async (email: string, password: string) => {
  try {
    const result = await Auth.signUp({
      username: email,
      password,
      attributes: {
        email,
      },
    });
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const confirmSignUp = async (email: string, code: string) => {
  try {
    await Auth.confirmSignUp(email, code);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const signIn = async (email: string, password: string) => {
  try {
    const user = await Auth.signIn(email, password);
    const session = await Auth.currentSession();
    
    const tokens: AuthTokens = {
      idToken: session.getIdToken().getJwtToken(),
      accessToken: session.getAccessToken().getJwtToken(),
      refreshToken: session.getRefreshToken().getToken(),
    };

    localStorage.setItem('authTokens', JSON.stringify(tokens));
    
    return { success: true, data: { user, tokens } };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const signOut = async () => {
  try {
    await Auth.signOut();
    localStorage.removeItem('authTokens');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const getCurrentUser = async () => {
  try {
    const user = await Auth.currentAuthenticatedUser();
    return { success: true, data: user };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const getCurrentSession = async (): Promise<AuthTokens | null> => {
  try {
    const session = await Auth.currentSession();
    
    const tokens: AuthTokens = {
      idToken: session.getIdToken().getJwtToken(),
      accessToken: session.getAccessToken().getJwtToken(),
      refreshToken: session.getRefreshToken().getToken(),
    };

    localStorage.setItem('authTokens', JSON.stringify(tokens));
    return tokens;
  } catch (error) {
    localStorage.removeItem('authTokens');
    return null;
  }
};

export const refreshAuthTokens = async (): Promise<AuthTokens | null> => {
  try {
    const currentUser = await Auth.currentAuthenticatedUser();
    const session = await Auth.currentSession();
    
    const tokens: AuthTokens = {
      idToken: session.getIdToken().getJwtToken(),
      accessToken: session.getAccessToken().getJwtToken(),
      refreshToken: session.getRefreshToken().getToken(),
    };

    localStorage.setItem('authTokens', JSON.stringify(tokens));
    return tokens;
  } catch (error) {
    localStorage.removeItem('authTokens');
    return null;
  }
};

export const getStoredTokens = (): AuthTokens | null => {
  try {
    const tokens = localStorage.getItem('authTokens');
    return tokens ? JSON.parse(tokens) : null;
  } catch {
    return null;
  }
};