import { APIGatewayProxyEvent } from 'aws-lambda';

export const getUserIdFromEvent = (event: APIGatewayProxyEvent): string | null => {
  try {
    const authContext = event.requestContext.authorizer;
    if (authContext && authContext.jwt && authContext.jwt.claims) {
      return authContext.jwt.claims.sub as string;
    }
    return null;
  } catch (error) {
    console.error('Error extracting user ID from event:', error);
    return null;
  }
};

export const getUserEmailFromEvent = (event: APIGatewayProxyEvent): string | null => {
  try {
    const authContext = event.requestContext.authorizer;
    if (authContext && authContext.jwt && authContext.jwt.claims) {
      return authContext.jwt.claims.email as string;
    }
    return null;
  } catch (error) {
    console.error('Error extracting user email from event:', error);
    return null;
  }
};