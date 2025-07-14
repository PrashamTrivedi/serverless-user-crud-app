import { APIGatewayProxyHandler } from 'aws-lambda';
import { QueryCommand, PutCommand, UpdateCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { dynamodb, TEAMS_TABLE } from '../utils/dynamodb';
import { getUserIdFromEvent } from '../utils/auth';
import { successResponse, errorResponse, notFoundResponse } from '../utils/response';
import { Team } from '../types';

export const getTeams: APIGatewayProxyHandler = async (event) => {
  try {
    const userId = getUserIdFromEvent(event);
    if (!userId) {
      return errorResponse('User ID not found in token', 401);
    }

    const command = new QueryCommand({
      TableName: TEAMS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
    });

    const result = await dynamodb.send(command);

    return successResponse(result.Items as Team[]);
  } catch (error) {
    console.error('Error fetching teams:', error);
    return errorResponse('Internal server error', 500);
  }
};

export const createTeam: APIGatewayProxyHandler = async (event) => {
  try {
    const userId = getUserIdFromEvent(event);
    if (!userId) {
      return errorResponse('User ID not found in token', 401);
    }

    if (!event.body) {
      return errorResponse('Request body is required');
    }

    const { teamName, sport, league } = JSON.parse(event.body);

    if (!teamName || !sport) {
      return errorResponse('teamName and sport are required fields');
    }

    const team: Team = {
      userId,
      teamId: uuidv4(),
      teamName,
      sport,
      league: league || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const command = new PutCommand({
      TableName: TEAMS_TABLE,
      Item: team,
    });

    await dynamodb.send(command);

    return successResponse(team);
  } catch (error) {
    console.error('Error creating team:', error);
    return errorResponse('Internal server error', 500);
  }
};

export const updateTeam: APIGatewayProxyHandler = async (event) => {
  try {
    const userId = getUserIdFromEvent(event);
    if (!userId) {
      return errorResponse('User ID not found in token', 401);
    }

    const teamId = event.pathParameters?.id;
    if (!teamId) {
      return errorResponse('Team ID is required');
    }

    if (!event.body) {
      return errorResponse('Request body is required');
    }

    const { teamName, sport, league } = JSON.parse(event.body);

    if (!teamName && !sport && league === undefined) {
      return errorResponse('At least one field must be provided for update');
    }

    const updateExpression: string[] = [];
    const expressionAttributeNames: Record<string, string> = {};
    const expressionAttributeValues: Record<string, any> = {};

    if (teamName) {
      updateExpression.push('#teamName = :teamName');
      expressionAttributeNames['#teamName'] = 'teamName';
      expressionAttributeValues[':teamName'] = teamName;
    }

    if (sport) {
      updateExpression.push('#sport = :sport');
      expressionAttributeNames['#sport'] = 'sport';
      expressionAttributeValues[':sport'] = sport;
    }

    if (league !== undefined) {
      updateExpression.push('#league = :league');
      expressionAttributeNames['#league'] = 'league';
      expressionAttributeValues[':league'] = league;
    }

    updateExpression.push('#updatedAt = :updatedAt');
    expressionAttributeNames['#updatedAt'] = 'updatedAt';
    expressionAttributeValues[':updatedAt'] = new Date().toISOString();

    const command = new UpdateCommand({
      TableName: TEAMS_TABLE,
      Key: { userId, teamId },
      UpdateExpression: `SET ${updateExpression.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW',
      ConditionExpression: 'attribute_exists(teamId)',
    });

    try {
      const result = await dynamodb.send(command);
      return successResponse(result.Attributes as Team);
    } catch (error: any) {
      if (error.name === 'ConditionalCheckFailedException') {
        return notFoundResponse('Team not found');
      }
      throw error;
    }
  } catch (error) {
    console.error('Error updating team:', error);
    return errorResponse('Internal server error', 500);
  }
};

export const deleteTeam: APIGatewayProxyHandler = async (event) => {
  try {
    const userId = getUserIdFromEvent(event);
    if (!userId) {
      return errorResponse('User ID not found in token', 401);
    }

    const teamId = event.pathParameters?.id;
    if (!teamId) {
      return errorResponse('Team ID is required');
    }

    const command = new DeleteCommand({
      TableName: TEAMS_TABLE,
      Key: { userId, teamId },
      ConditionExpression: 'attribute_exists(teamId)',
      ReturnValues: 'ALL_OLD',
    });

    try {
      const result = await dynamodb.send(command);
      return successResponse({ message: 'Team deleted successfully', deletedTeam: result.Attributes });
    } catch (error: any) {
      if (error.name === 'ConditionalCheckFailedException') {
        return notFoundResponse('Team not found');
      }
      throw error;
    }
  } catch (error) {
    console.error('Error deleting team:', error);
    return errorResponse('Internal server error', 500);
  }
};