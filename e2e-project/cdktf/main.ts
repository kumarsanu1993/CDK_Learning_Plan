import { Construct } from "constructs";
import { App, TerraformStack, TerraformOutput, AssetType, TerraformAsset } from "cdktf";
import { AwsProvider } from "@cdktf/provider-aws/lib/provider";
import { IamRole } from "@cdktf/provider-aws/lib/iam-role";
import { IamRolePolicyAttachment } from "@cdktf/provider-aws/lib/iam-role-policy-attachment";
import { LambdaFunction } from "@cdktf/provider-aws/lib/lambda-function";
import { Apigatewayv2Api } from "@cdktf/provider-aws/lib/apigatewayv2-api";
import { Apigatewayv2Integration } from "@cdktf/provider-aws/lib/apigatewayv2-integration";
import { Apigatewayv2Route } from "@cdktf/provider-aws/lib/apigatewayv2-route";
import { Apigatewayv2Stage } from "@cdktf/provider-aws/lib/apigatewayv2-stage";
import { LambdaPermission } from "@cdktf/provider-aws/lib/lambda-permission";
import * as path from "path";

class TaskApiStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    new AwsProvider(this, "AWS", {
      region: "us-east-1",
    });

    // Lambda Role
    const lambdaRole = new IamRole(this, "LambdaExecRole", {
      name: "task-api-lambda-role",
      assumeRolePolicy: JSON.stringify({
        Version: "2012-10-17",
        Statement: [{
          Action: "sts:AssumeRole",
          Principal: { Service: "lambda.amazonaws.com" },
          Effect: "Allow",
        }]
      })
    });

    new IamRolePolicyAttachment(this, "LambdaBasicExecution", {
      role: lambdaRole.name,
      policyArn: "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
    });

    // Package lambda code using CDKTF Asset
    const lambdaAsset = new TerraformAsset(this, "LambdaCodeAsset", {
      path: path.resolve(__dirname, "./lambda"),
      type: AssetType.ARCHIVE
    });

    // Create Task Lambda
    const createTaskLambda = new LambdaFunction(this, "CreateTaskLambda", {
      functionName: "CreateTaskFn",
      runtime: "nodejs18.x",
      handler: "create-task.handler",
      role: lambdaRole.arn,
      filename: lambdaAsset.path,
      sourceCodeHash: lambdaAsset.assetHash,
    });

    // Get Tasks Lambda
    const getTasksLambda = new LambdaFunction(this, "GetTasksLambda", {
      functionName: "GetTasksFn",
      runtime: "nodejs18.x",
      handler: "get-tasks.handler",
      role: lambdaRole.arn,
      filename: lambdaAsset.path,
      sourceCodeHash: lambdaAsset.assetHash,
    });

    // API Gateway (HTTP API is easier to configure for Lambda Proxy natively than V1 REST)
    const api = new Apigatewayv2Api(this, "TaskHttpApi", {
      name: "TaskManagementHttpApi",
      protocolType: "HTTP",
      corsConfiguration: {
        allowOrigins: ["*"],
        allowMethods: ["GET", "POST", "OPTIONS"]
      }
    });

    // Integrations
    const createIntegration = new Apigatewayv2Integration(this, "CreateIntegration", {
      apiId: api.id,
      integrationType: "AWS_PROXY",
      integrationUri: createTaskLambda.invokeArn,
      payloadFormatVersion: "2.0"
    });

    const getIntegration = new Apigatewayv2Integration(this, "GetIntegration", {
      apiId: api.id,
      integrationType: "AWS_PROXY",
      integrationUri: getTasksLambda.invokeArn,
      payloadFormatVersion: "2.0"
    });

    // Routes
    new Apigatewayv2Route(this, "PostTasksRoute", {
      apiId: api.id,
      routeKey: "POST /tasks",
      target: `integrations/${createIntegration.id}`
    });

    new Apigatewayv2Route(this, "GetTasksRoute", {
      apiId: api.id,
      routeKey: "GET /tasks",
      target: `integrations/${getIntegration.id}`
    });

    // Deploy Stage
    const stage = new Apigatewayv2Stage(this, "ApiStage", {
      apiId: api.id,
      name: "$default",
      autoDeploy: true
    });

    // Permissions allowing API Gateway to invoke Lambdas
    new LambdaPermission(this, "ApiGatewayInvokeCreate", {
      action: "lambda:InvokeFunction",
      functionName: createTaskLambda.functionName,
      principal: "apigateway.amazonaws.com",
      sourceArn: `${api.executionArn}/*/*`
    });

    new LambdaPermission(this, "ApiGatewayInvokeGet", {
      action: "lambda:InvokeFunction",
      functionName: getTasksLambda.functionName,
      principal: "apigateway.amazonaws.com",
      sourceArn: `${api.executionArn}/*/*`
    });

    new TerraformOutput(this, "ApiEndpoint", {
      value: stage.invokeUrl,
      description: "Frontend HTTP API Endpoint URI"
    });
  }
}

const app = new App();
new TaskApiStack(app, "task-api-cdktf");
app.synth();
