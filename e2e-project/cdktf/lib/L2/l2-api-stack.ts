import { Construct } from "constructs";
import { TerraformStack, TerraformOutput, AssetType, TerraformAsset } from "cdktf";
import { AwsProvider } from "@cdktf/provider-aws/lib/provider";
import { IamRole } from "@cdktf/provider-aws/lib/iam-role";
import { IamRolePolicyAttachment } from "@cdktf/provider-aws/lib/iam-role-policy-attachment";
import { LambdaFunction } from "@cdktf/provider-aws/lib/lambda-function";
import * as path from "path";

/**
 * L2: Custom Typescript Construct encapsulating Terraform Resources into a reusable Object.
 * Replaces HCL standard "modules".
 */
export class CdktfServerlessFunction extends Construct {
  public readonly functionName: string;
  public readonly invokeArn: string;

  constructor(scope: Construct, id: string, props: { functionName: string, handler: string, roleName: string }) {
    super(scope, id);

    const role = new IamRole(this, "Role", {
      name: props.roleName,
      assumeRolePolicy: JSON.stringify({
        Version: "2012-10-17",
        Statement: [{ Action: "sts:AssumeRole", Principal: { Service: "lambda.amazonaws.com" }, Effect: "Allow" }]
      })
    });

    new IamRolePolicyAttachment(this, "Policy", {
      role: role.name,
      policyArn: "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
    });

    const asset = new TerraformAsset(this, "Asset", {
      path: path.resolve(__dirname, "../../../lambda"),
      type: AssetType.ARCHIVE
    });

    const lambda = new LambdaFunction(this, "Lambda", {
      functionName: props.functionName,
      runtime: "nodejs18.x",
      handler: props.handler,
      role: role.arn,
      filename: asset.path,
      sourceCodeHash: asset.assetHash,
    });

    this.functionName = lambda.functionName;
    this.invokeArn = lambda.invokeArn;
  }
}

export class L2TaskApiStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);
    new AwsProvider(this, "AWS", { region: "us-east-1" });

    // L2 IN ACTION: Deploying Lambdas using the Custom TS Construct gracefully!
    const createTask = new CdktfServerlessFunction(this, "CreateTaskL2", {
      functionName: "CreateTaskFnL2",
      handler: "create-task.handler",
      roleName: "l2-create-role-cdktf"
    });

    const getTasks = new CdktfServerlessFunction(this, "GetTasksL2", {
      functionName: "GetTasksFnL2",
      handler: "get-tasks.handler",
      roleName: "l2-get-role-cdktf"
    });
  }
}
