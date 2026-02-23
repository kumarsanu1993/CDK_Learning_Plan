import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as path from 'path';

export class ApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Lambda 1: Create Task
    const createTaskLambda = new lambda.Function(this, 'CreateTaskHandler', {
      runtime: lambda.Runtime.NODEJS_18_X,
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda')),
      handler: 'create-task.handler',
      environment: {
        TABLE_NAME: 'TasksTable' // PlaceHolder for actual DB
      }
    });

    // Lambda 2: Get Tasks
    const getTasksLambda = new lambda.Function(this, 'GetTasksHandler', {
      runtime: lambda.Runtime.NODEJS_18_X,
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda')),
      handler: 'get-tasks.handler',
    });

    // API Gateway setup
    const api = new apigateway.RestApi(this, 'TaskApi', {
      restApiName: 'Task Management System',
      description: 'Handles task requests from the Frontend',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS
      }
    });

    // API Routing
    const tasks = api.root.addResource('tasks');
    
    // POST /tasks -> CreateTask
    tasks.addMethod('POST', new apigateway.LambdaIntegration(createTaskLambda));
    
    // GET /tasks -> GetTasks
    tasks.addMethod('GET', new apigateway.LambdaIntegration(getTasksLambda));
    
    // Output the API URL for the Frontend
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'The endpoint URL for the Frontend to hit.'
    });
  }
}
