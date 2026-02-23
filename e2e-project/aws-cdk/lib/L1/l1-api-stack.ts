import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigw from 'aws-cdk-lib/aws-apigateway';

export class L1ApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // L1: Raw CloudFormation Role (We must explicitly define the AssumeRole trust policy)
    const role = new iam.CfnRole(this, 'LambdaExecutionRole', {
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [{
          Action: 'sts:AssumeRole',
          Effect: 'Allow',
          Principal: { Service: 'lambda.amazonaws.com' }
        }]
      },
      managedPolicyArns: ['arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole']
    });

    // L1: Raw CloudFormation Function using inline string code
    const createTaskFn = new lambda.CfnFunction(this, 'CreateTaskL1', {
      code: {
        zipFile: `exports.handler = async (event) => { return { statusCode: 201, body: 'Task Created using L1 Raw CloudFormation Construct' }; };`
      },
      handler: 'index.handler',
      role: role.attrArn,
      runtime: 'nodejs18.x'
    });

    // L1: Raw API Gateway 
    const restApi = new apigw.CfnRestApi(this, 'TaskApiL1', {
      name: 'TaskApi-L1-CFN',
    });

    // L1: Raw Gateway Resource (/tasks)
    const taskResource = new apigw.CfnResource(this, 'TaskResourceL1', {
      restApiId: restApi.ref,
      parentId: restApi.attrRootResourceId,
      pathPart: 'tasks'
    });

    // L1: Raw Gateway Method wrapping the AWS_PROXY integration 
    const postMethod = new apigw.CfnMethod(this, 'PostTaskMethodL1', {
      restApiId: restApi.ref,
      resourceId: taskResource.ref,
      httpMethod: 'POST',
      authorizationType: 'NONE',
      integration: {
        type: 'AWS_PROXY',
        integrationHttpMethod: 'POST',
        // Extremely brittle string interpolations matching CloudFormation requirements
        uri: `arn:aws:apigateway:${this.region}:lambda:path/2015-03-31/functions/${createTaskFn.attrArn}/invocations`
      }
    });

    // L1: Raw execution permissions mapping Gateway back to the Lambda
    new lambda.CfnPermission(this, 'ApiGwInvokeL1', {
      action: 'lambda:InvokeFunction',
      functionName: createTaskFn.attrArn,
      principal: 'apigateway.amazonaws.com',
      sourceArn: `arn:aws:execute-api:${this.region}:${this.account}:${restApi.ref}/*/*/*`
    });
  }
}
