import { Handler } from 'aws-lambda';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { dynamodb, USERS_TABLE } from '../utils/dynamodb';
import { CognitoEvent, User } from '../types';

export const handler: Handler<CognitoEvent, CognitoEvent> = async (event) => {
  console.log('PostConfirmation trigger event:', JSON.stringify(event, null, 2));

  try {
    const { userName, request } = event;
    const { email, sub } = request.userAttributes;

    const user: User = {
      userId: sub,
      email: email,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const command = new PutCommand({
      TableName: USERS_TABLE,
      Item: user,
    });

    await dynamodb.send(command);

    console.log(`User profile created for ${email} with ID ${sub}`);

    return event;
  } catch (error) {
    console.error('Error creating user profile:', error);
    throw error;
  }
};