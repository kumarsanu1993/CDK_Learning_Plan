import "cdktf/lib/testing/adapters/jest";
import { Testing } from "cdktf";
import { L1TaskApiStack } from "../lib/L1/l1-api-stack";
import { L2TaskApiStack } from "../lib/L2/l2-api-stack";
import { L3TaskApiStack } from "../lib/L3/l3-api-stack";
import { LambdaFunction } from "@cdktf/provider-aws/lib/lambda-function";
import { Apigatewayv2Api } from "@cdktf/provider-aws/lib/apigatewayv2-api";

describe('HashiCorp CDKTF Assertions (L1, L2, L3)', () => {

  test('L1 Stack synthesizes raw Terraform Resources mapping 1:1 exactly', () => {
    const app = Testing.app();
    const stack = new L1TaskApiStack(app, 'TestL1');
    const synthesized = Testing.synth(stack);

    // Validating the raw Terraform provider Resource properties natively against JSON payloads
    expect(synthesized).toHaveResourceWithProperties(LambdaFunction, {
      function_name: 'CreateTaskFnL1',
      runtime: 'nodejs18.x'
    });
    
    expect(synthesized).toHaveResource(Apigatewayv2Api);
  });

  test('L2 Custom Construct generates repeating Roles and Functions securely', () => {
    const app = Testing.app();
    const stack = new L2TaskApiStack(app, 'TestL2');
    const synthesized = Testing.synth(stack);

    // The Stack utilizes the L2 Class twice explicitly for two completely distinct lambdas, 
    // it MUST provision exactly 2 Terraform Lambda function resources automatically!
    // @ts-ignore
    const lambdaCount = JSON.parse(synthesized).resource.aws_lambda_function;
    expect(Object.keys(lambdaCount).length).toBe(2);
  });

  test('L3 God Pattern deploys massive HTTP Proxy architecture cleanly', () => {
    const app = Testing.app();
    const stack = new L3TaskApiStack(app, 'TestL3');
    const synthesized = Testing.synth(stack);

    // The L3 pattern automatically spins up the HttpGateway organically spanning deep configuration boundaries
    expect(synthesized).toHaveResourceWithProperties(Apigatewayv2Api, {
      protocol_type: 'HTTP'
    });
  });
});
