import { APIGatewayProxyHandler } from 'aws-lambda';
import { GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { dynamodb, USERS_TABLE } from '../utils/dynamodb';
import { getUserIdFromEvent } from '../utils/auth';
import { successResponse, errorResponse, notFoundResponse } from '../utils/response';
import { User } from '../types';

export const getProfile: APIGatewayProxyHandler = async (event) => {
  try {
    const userId = getUserIdFromEvent(event);
    if (!userId) {
      return errorResponse('User ID not found in token', 401);
    }

    const command = new GetCommand({
      TableName: USERS_TABLE,
      Key: { userId },
    });

    const result = await dynamodb.send(command);

    if (!result.Item) {
      return notFoundResponse('User profile not found');
    }

    return successResponse(result.Item as User);
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return errorResponse('Internal server error', 500);
  }
};

export const updateProfile: APIGatewayProxyHandler = async (event) => {
  try {
    const userId = getUserIdFromEvent(event);
    if (!userId) {
      return errorResponse('User ID not found in token', 401);
    }

    if (!event.body) {
      return errorResponse('Request body is required');
    }

    const { firstName, lastName } = JSON.parse(event.body);

    if (!firstName && !lastName) {
      return errorResponse('At least one field (firstName or lastName) is required');
    }

    const updateExpression: string[] = [];
    const expressionAttributeNames: Record<string, string> = {};
    const expressionAttributeValues: Record<string, any> = {};

    if (firstName) {
      updateExpression.push('#firstName = :firstName');
      expressionAttributeNames['#firstName'] = 'firstName';
      expressionAttributeValues[':firstName'] = firstName;
    }

    if (lastName) {
      updateExpression.push('#lastName = :lastName');
      expressionAttributeNames['#lastName'] = 'lastName';
      expressionAttributeValues[':lastName'] = lastName;
    }

    updateExpression.push('#updatedAt = :updatedAt');
    expressionAttributeNames['#updatedAt'] = 'updatedAt';
    expressionAttributeValues[':updatedAt'] = new Date().toISOString();

    const command = new UpdateCommand({
      TableName: USERS_TABLE,
      Key: { userId },
      UpdateExpression: `SET ${updateExpression.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW',
    });

    const result = await dynamodb.send(command);

    return successResponse(result.Attributes as User);
  } catch (error) {
    console.error('Error updating user profile:', error);
    return errorResponse('Internal server error', 500);
  }
};