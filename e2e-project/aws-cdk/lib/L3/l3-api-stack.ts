import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as path from 'path';

/**
 * 1. Define the Custom L3 Construct Pattern.
 * This encapsulates an immensely complex architecture into a reusable "Microservice" container.
 */
export class TaskManagementMicroservice extends Construct {
  public readonly apiUrl: string;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    const routerLambda = new lambda.Function(this, 'Router', {
      runtime: lambda.Runtime.NODEJS_18_X,
      code: lambda.Code.fromAsset(path.join(__dirname, '../../../lambda')),
      handler: 'get-tasks.handler', 
    });

    // L3 Pattern: LambdaRestApi organically abstracts ALL Gateway integrations, Methods, and default Proxy routing.
    const api = new apigateway.LambdaRestApi(this, 'MicroserviceApi', {
      handler: routerLambda,
      restApiName: 'TaskMicroservice-L3-Pattern',
      proxy: true // Automagically deploys a greedy {proxy+} route natively!
    });

    this.apiUrl = api.url;
  }
}

/**
 * 2. Consume the L3 Construct purely inside the Stack.
 */
export class L3ApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);
    
    // Deploying the massive architecture in literally 1 organic line of code:
    new TaskManagementMicroservice(this, 'CoreMicroserviceApp');
  }
}
