import { Construct } from "constructs";
import { TerraformStack, TerraformOutput, AssetType, TerraformAsset } from "cdktf";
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

export class L1TaskApiStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    new AwsProvider(this, "AWS", { region: "us-east-1" });

    // L1: Raw 1-to-1 Terraform Resource (Equivalent to resource "aws_iam_role")
    const lambdaRole = new IamRole(this, "LambdaExecRole", {
      name: "l1-task-api-role",
      assumeRolePolicy: JSON.stringify({
        Version: "2012-10-17",
        Statement: [{ Action: "sts:AssumeRole", Principal: { Service: "lambda.amazonaws.com" }, Effect: "Allow" }]
      })
    });

    new IamRolePolicyAttachment(this, "LambdaBasicExecution", {
      role: lambdaRole.name,
      policyArn: "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
    });

    const lambdaAsset = new TerraformAsset(this, "LambdaCodeAsset", {
      path: path.resolve(__dirname, "../../../lambda"),
      type: AssetType.ARCHIVE
    });

    // L1: Raw Lambda Function
    const createTaskLambda = new LambdaFunction(this, "CreateTaskLambda", {
      functionName: "CreateTaskFnL1",
      runtime: "nodejs18.x",
      handler: "create-task.handler",
      role: lambdaRole.arn,
      filename: lambdaAsset.path,
      sourceCodeHash: lambdaAsset.assetHash,
    });

    // L1: Raw API Gateway HTTP API
    const api = new Apigatewayv2Api(this, "TaskHttpApi", {
      name: "TaskManagementHttpApiL1",
      protocolType: "HTTP"
    });

    const createIntegration = new Apigatewayv2Integration(this, "CreateIntegration", {
      apiId: api.id,
      integrationType: "AWS_PROXY",
      integrationUri: createTaskLambda.invokeArn,
      payloadFormatVersion: "2.0"
    });

    new Apigatewayv2Route(this, "PostTasksRoute", {
      apiId: api.id,
      routeKey: "POST /tasks",
      target: `integrations/${createIntegration.id}`
    });

    const stage = new Apigatewayv2Stage(this, "ApiStage", {
      apiId: api.id,
      name: "$default",
      autoDeploy: true
    });

    new LambdaPermission(this, "ApiGatewayInvokeCreate", {
      action: "lambda:InvokeFunction",
      functionName: createTaskLambda.functionName,
      principal: "apigateway.amazonaws.com",
      sourceArn: `${api.executionArn}/*/*`
    });

    new TerraformOutput(this, "ApiEndpoint", { value: stage.invokeUrl });
  }
}
