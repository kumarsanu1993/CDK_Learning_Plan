import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as path from 'path';

export class L2ApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // L2 Construct: Sensible defaults. Automatically calculates Roles, IAM permissions, and S3 asset bundling.
    const createTaskLambda = new lambda.Function(this, 'CreateTaskHandler', {
      runtime: lambda.Runtime.NODEJS_18_X,
      code: lambda.Code.fromAsset(path.join(__dirname, '../../../lambda')),
      handler: 'create-task.handler',
    });

    // L2 Construct: Automatically builds underlying RestApi
    const api = new apigateway.RestApi(this, 'TaskApiL2', {
      restApiName: 'Task Management L2',
    });

    // L2 Construct: Fluent routing. Automatically generates the CfnMethod, CfnResource, and CfnPermissions
    const tasks = api.root.addResource('tasks');
    tasks.addMethod('POST', new apigateway.LambdaIntegration(createTaskLambda));
  }
}
