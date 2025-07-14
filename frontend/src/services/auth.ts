import { Amplify } from 'aws-amplify'
import { signUp as amplifySignUp, confirmSignUp as amplifyConfirmSignUp, signIn as amplifySignIn, signOut as amplifySignOut, getCurrentUser as amplifyGetCurrentUser, fetchAuthSession } from 'aws-amplify/auth'
import {AuthTokens} from '../types'

export const configureAmplify = (userPoolId: string, userPoolClientId: string, region: string = 'us-east-1') => {
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId,
        userPoolClientId,
        loginWith: {
          email: true,
        },
      },
    },
  })
}

export const signUp = async (email: string, password: string) => {
  try {
    const result = await amplifySignUp({
      username: email,
      password,
      options: {
        userAttributes: {
          email,
        },
      },
    })
    return {success: true, data: result}
  } catch (error: any) {
    return {success: false, error: error.message}
  }
}

export const confirmSignUp = async (email: string, code: string) => {
  try {
    await amplifyConfirmSignUp({
      username: email,
      confirmationCode: code,
    })
    return {success: true}
  } catch (error: any) {
    return {success: false, error: error.message}
  }
}

export const signIn = async (email: string, password: string) => {
  try {
    const result = await amplifySignIn({
      username: email,
      password,
    })
    const session = await fetchAuthSession()

    const tokens: AuthTokens = {
      idToken: session.tokens?.idToken?.toString() || '',
      accessToken: session.tokens?.accessToken?.toString() || '',
      refreshToken: session.tokens?.refreshToken || '',
    }

    localStorage.setItem('authTokens', JSON.stringify(tokens))

    return {success: true, data: {user: result, tokens}}
  } catch (error: any) {
    return {success: false, error: error.message}
  }
}

export const signOut = async () => {
  try {
    await amplifySignOut()
    localStorage.removeItem('authTokens')
    return {success: true}
  } catch (error: any) {
    return {success: false, error: error.message}
  }
}

export const getCurrentUser = async () => {
  try {
    const user = await amplifyGetCurrentUser()
    return {success: true, data: user}
  } catch (error: any) {
    return {success: false, error: error.message}
  }
}

export const getCurrentSession = async (): Promise<AuthTokens | null> => {
  try {
    const session = await fetchAuthSession()

    const tokens: AuthTokens = {
      idToken: session.tokens?.idToken?.toString() || '',
      accessToken: session.tokens?.accessToken?.toString() || '',
      refreshToken: session.tokens?.refreshToken || '',
    }

    localStorage.setItem('authTokens', JSON.stringify(tokens))
    return tokens
  } catch (error) {
    localStorage.removeItem('authTokens')
    return null
  }
}

export const refreshAuthTokens = async (): Promise<AuthTokens | null> => {
  try {
    const session = await fetchAuthSession({ forceRefresh: true })

    const tokens: AuthTokens = {
      idToken: session.tokens?.idToken?.toString() || '',
      accessToken: session.tokens?.accessToken?.toString() || '',
      refreshToken: session.tokens?.refreshToken || '',
    }

    localStorage.setItem('authTokens', JSON.stringify(tokens))
    return tokens
  } catch (error) {
    localStorage.removeItem('authTokens')
    return null
  }
}

export const getStoredTokens = (): AuthTokens | null => {
  try {
    const tokens = localStorage.getItem('authTokens')
    return tokens ? JSON.parse(tokens) : null
  } catch {
    return null
  }
}