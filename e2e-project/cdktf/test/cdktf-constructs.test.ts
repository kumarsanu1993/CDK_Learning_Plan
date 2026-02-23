import { Testing } from "cdktf";
import { L1TaskApiStack } from "../lib/L1/l1-api-stack";
import { L2TaskApiStack } from "../lib/L2/l2-api-stack";
import { L3TaskApiStack } from "../lib/L3/l3-api-stack";

describe('HashiCorp CDKTF Assertions (L1, L2, L3)', () => {

  test('L1 Stack synthesizes raw Terraform Resources mapping 1:1 exactly', () => {
    const app = Testing.app();
    const stack = new L1TaskApiStack(app, 'TestL1');
    const synthesized = Testing.synth(stack);
    const parsed = JSON.parse(synthesized);

    // Validating the raw Terraform provider Resource properties natively against JSON payloads
    const lambdas = parsed.resource.aws_lambda_function;
    expect(lambdas).toBeDefined();

    // Check specific L1 function attributes
    const l1FunctionKey = Object.keys(lambdas)[0];
    expect(lambdas[l1FunctionKey].function_name).toBe("CreateTaskFnL1");
    expect(lambdas[l1FunctionKey].runtime).toBe("nodejs18.x");

    // Check API gateway presence
    const apis = parsed.resource.aws_apigatewayv2_api;
    expect(apis).toBeDefined();
  });

  test('L2 Custom Construct generates repeating Roles and Functions securely', () => {
    const app = Testing.app();
    const stack = new L2TaskApiStack(app, 'TestL2');
    const synthesized = Testing.synth(stack);
    const parsed = JSON.parse(synthesized);

    // The Stack utilizes the L2 Class twice explicitly for two completely distinct lambdas, 
    // it MUST provision exactly 2 Terraform Lambda function resources automatically!
    const lambdaCount = parsed.resource.aws_lambda_function;
    expect(Object.keys(lambdaCount).length).toBe(2);
  });

  test('L3 God Pattern deploys massive HTTP Proxy architecture cleanly', () => {
    const app = Testing.app();
    const stack = new L3TaskApiStack(app, 'TestL3');
    const synthesized = Testing.synth(stack);
    const parsed = JSON.parse(synthesized);

    // The L3 pattern automatically spins up the HttpGateway organically spanning deep configuration boundaries
    const apis = parsed.resource.aws_apigatewayv2_api;
    const l3ApiKey = Object.keys(apis)[0];

    expect(apis[l3ApiKey].protocol_type).toBe("HTTP");
  });
});
