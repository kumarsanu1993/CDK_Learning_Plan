# Core Components of AWS CDK

Whether you are using standard AWS CDK (synthesis to CloudFormation) or CDKTF (synthesis to Terraform), the foundational architectural components and hierarchy remain exactly the same. AWS CDK is organized into a strict hierarchical tree.

---

## 1. The App (Root)
`App` is the root of the entire CDK construct tree. It acts as the container for one or more Stacks. 
- You typically instantiate the App inside your `main.ts` entry point.
- The App scope is responsible for finally calling `.synth()`, which traverses the tree and outputs the final CloudFormation templates (or Terraform JSON).

```typescript
import { App } from "aws-cdk-lib";
const app = new App();
```

## 2. Stacks
A `Stack` represents a single deployable unit. 
- **In AWS CDK**: It maps 1:1 to an AWS CloudFormation Stack.
- **In CDKTF**: It maps 1:1 to a Terraform `.tfstate` file boundary.
- All resources logically grouped together that share the same lifecycle should belong to the same Stack.
- You can have multiple Stacks in a single App (e.g., `NetworkStack` and `DatabaseStack`).

```typescript
import { Stack, StackProps } from "aws-cdk-lib";
import { Construct } from "constructs";

export class MyDatabaseStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);
    // ... resources defined here
  }
}
```

## 3. Constructs (L1, L2, L3)
Constructs are the basic building blocks of CDK apps. A construct represents a "cloud component" and encapsulates everything AWS needs to create the component. 

CDK utilizes a hierarchy of construct abstractions:

### L1 Constructs (CFN Resources / Terraform Resources)
- **What they are**: Auto-generated wrappers around the raw underlying CloudFormation components (or raw Terraform Providers).
- **Naming**: Typically prefixed with `Cfn` in AWS CDK (e.g., `CfnBucket`). In CDKTF, these are your standard imported resources.
- **Use Case**: When you need exact, granular control over every single property mapping 1:1 with the underlying API. They provide zero abstraction or sensible defaults.

### L2 Constructs (AWS Constructs)
- **What they are**: Hand-written, higher-level abstractions crafted by the AWS CDK Team.
- **Naming**: Standard names (e.g., `Bucket`, `Vpc`).
- **Use Case**: 90% of your daily work. They provide sensible, secure defaults, boilerplate reduction, and convenience methods (like `bucket.grantRead(role)`). 
- *(Note: CDKTF has "AWS Adapter" constructs that mimic L2 constructs for Terraform natively).*

### L3 Constructs (Patterns)
- **What they are**: Multi-resource architectural patterns designed to accomplish specific tasks.
- **Examples**: `ApplicationLoadBalancedFargateService` or `ServerlessRestApi`.
- **Use Case**: Provisioning massive enterprise architectures in 5 lines of code. They hook together VPCs, Load Balancers, ECS Clusters, and standard IAM Roles automatically behind the scenes.

---

## 4. Environments (`env`)
Environments explicitly define the target AWS Account ID and AWS Region where a Stack will be deployed.
- By default, stacks are "environment-agnostic" (meaning they deploy using whatever default CLI credentials you have active).
- For production, Stacks should explicitly bind to fixed Accounts/Regions prevents accidental deployments locally.

```typescript
new MyDatabaseStack(app, "Prod-DB", {
  env: { account: "123456789012", region: "us-east-1" }
});
```

## 5. Context
Context comprises cached values or dynamic inputs passed into the CDK tree during synthesis.
- **Usage**: Used to avoid hardcoding AMI IDs, VPC IDs, or retrieving SSM parameters dynamically.
- Passed via `cdk.json` or explicitly during CLI execution via `cdk synth -c key=value`.

## 6. Assets
Assets are local files, directories, or Docker images that are inherently bound to the CDK application deployment.
- **Example**: Compiling a raw local `./lambda` folder containing Javascript and automatically generating the S3 Bucket, uploading the ZIP, and pointing the AWS API to it simultaneously via `aws_lambda.Code.fromAsset()`.
