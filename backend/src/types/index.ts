export interface User {
  userId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Team {
  userId: string;
  teamId: string;
  teamName: string;
  sport: string;
  league?: string;
  createdAt: string;
  updatedAt: string;
}

export interface APIResponse<T = any> {
  statusCode: number;
  headers: {
    'Content-Type': string;
    'Access-Control-Allow-Origin': string;
    'Access-Control-Allow-Methods': string;
    'Access-Control-Allow-Headers': string;
  };
  body: string;
}

export interface CognitoEvent {
  userName: string;
  request: {
    userAttributes: {
      email: string;
      sub: string;
    };
  };
  response: {};
}