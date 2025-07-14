# Serverless User CRUD API with React Frontend

A complete serverless application built with AWS Lambda, DynamoDB, Cognito, and React.js for user management and sports team tracking.

## Architecture

- **Backend**: Serverless Framework v3, TypeScript Lambda functions, DynamoDB, API Gateway
- **Authentication**: AWS Cognito with JWT tokens
- **Frontend**: React.js with TypeScript, Tailwind CSS
- **Hosting**: S3 static website with CloudFront CDN
- **CI/CD**: GitHub Actions

## Features

- User registration and authentication with email verification
- Profile management (create, read, update)
- Favorite sports teams management (CRUD operations)
- Automatic JWT token refresh
- Responsive UI with Tailwind CSS
- Serverless infrastructure deployment
- CI/CD pipeline for automated deployments

## Project Structure

```
├── backend/                 # Serverless backend
│   ├── src/
│   │   ├── handlers/       # Lambda function handlers
│   │   ├── types/          # TypeScript type definitions
│   │   └── utils/          # Utility functions
│   ├── serverless.yml      # Serverless configuration
│   ├── package.json
│   └── tsconfig.json
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API and auth services
│   │   ├── hooks/          # Custom React hooks
│   │   └── types/          # TypeScript types
│   ├── package.json
│   └── tailwind.config.js
├── .github/workflows/      # CI/CD configuration
└── README.md
```

## Prerequisites

- Node.js 18+ and npm
- AWS CLI configured with appropriate permissions
- Serverless Framework CLI (`npm install -g serverless`)

## Local Development Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd serverless-user-crud-api
```

### 2. Backend Setup

```bash
cd backend
npm install
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

### 4. Environment Configuration

Copy the frontend environment template:

```bash
cd frontend
cp .env.sample .env
```

Update `.env` with your AWS configuration after deployment.

## Deployment

### Backend Deployment

```bash
cd backend
npm run deploy
```

This will create:
- DynamoDB tables for users and teams
- Cognito User Pool and Client
- Lambda functions for API endpoints
- API Gateway HTTP API with Cognito authorizer
- S3 bucket for frontend hosting
- CloudFront distribution

### Frontend Deployment

After backend deployment, update frontend environment variables:

```bash
cd frontend
# Update .env with values from backend deployment
npm run build
```

Deploy to S3:

```bash
aws s3 sync build/ s3://your-s3-bucket-name --delete
```

### Environment Variables

The frontend requires these environment variables:

- `REACT_APP_API_URL`: API Gateway endpoint URL
- `REACT_APP_USER_POOL_ID`: Cognito User Pool ID
- `REACT_APP_USER_POOL_CLIENT_ID`: Cognito User Pool Client ID
- `REACT_APP_AWS_REGION`: AWS region (default: us-east-1)

## API Endpoints

### Authentication
- `POST /signup` - User registration (handled by Cognito)
- `POST /signin` - User authentication (handled by Cognito)
- `POST /signout` - User logout (handled by Cognito)

### Profile Management
- `GET /profile` - Get user profile
- `PUT /profile` - Update user profile

### Sports Teams Management
- `GET /teams` - Get user's favorite teams
- `POST /teams` - Add favorite team
- `PUT /teams/{id}` - Update favorite team
- `DELETE /teams/{id}` - Delete favorite team

All API endpoints (except authentication) require a valid JWT token in the Authorization header.

## Database Schema

### Users Table
- `userId` (String, Primary Key) - Cognito user ID
- `email` (String) - User email
- `firstName` (String, Optional) - User first name
- `lastName` (String, Optional) - User last name
- `createdAt` (String) - ISO timestamp
- `updatedAt` (String) - ISO timestamp

### Teams Table
- `userId` (String, Partition Key) - Cognito user ID
- `teamId` (String, Sort Key) - UUID for team
- `teamName` (String) - Name of the team
- `sport` (String) - Sport type
- `league` (String, Optional) - League name
- `createdAt` (String) - ISO timestamp
- `updatedAt` (String) - ISO timestamp

## CI/CD Pipeline

The GitHub Actions workflow automatically:

1. **Backend Deployment**:
   - Installs dependencies
   - Builds TypeScript code
   - Deploys serverless stack
   - Extracts deployment outputs

2. **Frontend Deployment**:
   - Installs dependencies
   - Builds React app with environment variables
   - Syncs build to S3
   - Invalidates CloudFront cache

### Required GitHub Secrets

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`

## Local Development

### Backend

```bash
cd backend
npm run offline  # Start serverless offline
```

### Frontend

```bash
cd frontend
npm start  # Start React development server
```

## Security Features

- JWT token-based authentication
- Automatic token refresh
- CORS configuration
- Input validation
- Error handling
- Secure headers via CloudFront

## Cost Optimization

- DynamoDB On-Demand pricing
- Lambda pay-per-request
- S3 static hosting
- CloudFront CDN for performance
- Serverless architecture scales to zero

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure API Gateway CORS is properly configured
2. **Authentication Fails**: Check Cognito configuration and JWT token validity
3. **Deploy Fails**: Verify AWS permissions and region settings
4. **Frontend Build Fails**: Ensure all environment variables are set

### Logs

- **Backend Logs**: `serverless logs -f functionName`
- **CloudWatch**: Monitor Lambda function logs
- **Browser Console**: Check for JavaScript errors

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details