import { Construct } from "constructs";
import { TerraformStack, TerraformOutput } from "cdktf";
import { AwsProvider } from "@cdktf/provider-aws/lib/provider";
import { Apigatewayv2Api } from "@cdktf/provider-aws/lib/apigatewayv2-api";
import { Apigatewayv2Integration } from "@cdktf/provider-aws/lib/apigatewayv2-integration";
import { Apigatewayv2Route } from "@cdktf/provider-aws/lib/apigatewayv2-route";
import { Apigatewayv2Stage } from "@cdktf/provider-aws/lib/apigatewayv2-stage";
import { LambdaPermission } from "@cdktf/provider-aws/lib/lambda-permission";
import { CdktfServerlessFunction } from "../L2/l2-api-stack"; // Reusing the L2 Construct

/**
 * L3: Creating a massive Architectural Pattern (God Construct).
 * This Construct provisions the entire API Gateway, proxy Integrations, routing configurations, 
 * and ties it to a target Lambda dynamically behind the scenes natively replacing Terragrunt stacks.
 */
export class CdktfMicroservicePattern extends Construct {
  public readonly apiUrl: string;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    // Provisions Gateway
    const api = new Apigatewayv2Api(this, "HttpApi", { name: `MicroserviceApi-${id}`, protocolType: "HTTP" });
    const stage = new Apigatewayv2Stage(this, "Stage", { apiId: api.id, name: "$default", autoDeploy: true });
    
    this.apiUrl = stage.invokeUrl;

    // Provisions Lambda natively invoking the L2 reusable construct!
    const routerLambda = new CdktfServerlessFunction(this, "RouterLambda", {
      functionName: `RouterFn-${id}`, handler: "get-tasks.handler", roleName: `router-role-${id}-cdktf`
    });

    // Provisions massive underlying Integration/Route bindings organically
    const integration = new Apigatewayv2Integration(this, "Integration", {
      apiId: api.id, integrationType: "AWS_PROXY", integrationUri: routerLambda.invokeArn, payloadFormatVersion: "2.0"
    });

    new Apigatewayv2Route(this, "ProxyRoute", {
      apiId: api.id, routeKey: "ANY /{proxy+}", target: `integrations/${integration.id}`
    });

    new LambdaPermission(this, "Permission", {
      action: "lambda:InvokeFunction", functionName: routerLambda.functionName, principal: "apigateway.amazonaws.com", sourceArn: `${api.executionArn}/*/*`
    });
  }
}

export class L3TaskApiStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);
    new AwsProvider(this, "AWS", { region: "us-east-1" });

    // L3 IN ACTION: Launch an entire E2E Microservice Architecture in literally 1 organic line of code structure!
    const service = new CdktfMicroservicePattern(this, "TaskMicroserviceL3");
    
    new TerraformOutput(this, "FinalEndpoint", { value: service.apiUrl });
  }
}
