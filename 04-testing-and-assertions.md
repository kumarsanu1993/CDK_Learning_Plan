# Testing and Assertions in AWS CDK & CDKTF

One of the largest paradigm shifts from HCL (Terraform) or YAML (CloudFormation) to CDK frameworks is the ability to write **native unit tests** for your infrastructure. Because your infrastructure is now instantiated as software objects (TypeScript classes), you can use standard software testing frameworks like **Jest** to validate your architecture *before* it ever touches the cloud API or terraform CLI.

This document breaks down how Assertions operate across both native AWS CDK and HashiCorp CDKTF.

---

## 🏗️ 1. Why Test Infrastructure?
With standard Terraform, catching an insecure S3 Bucket (e.g., missing public access blocks) usually requires external tools like `tfsec` or `checkov` running against the static HCL code.

With CDK/CDKTF, you natively write code asserting that the resulting synthesized payload MUST contain specific, secure configurations. If a junior engineer accidentally removes the encryption flag from your custom `SecureDatabase` module, the Jest unit test explicitly fails instantly in the CI/CD pipeline, halting the build.

---

## 🔍 2. Testing in Native AWS CDK (CloudFormation)

AWS CDK provides the `aws-cdk-lib/assertions` module. It synthesizes the stack in memory and allows you to query the resulting CloudFormation template JSON.

### Fine-Grained Assertions
You verify that specific resources possess specific exact properties.

```typescript
import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { MyDatabaseStack } from '../lib/database-stack';

test('DynamoDB Table is Encrypted and has Point-In-Time Recovery', () => {
  const app = new cdk.App();
  // 1. Instantiate the Stack in memory
  const stack = new MyDatabaseStack(app, 'TestStack');
  
  // 2. Extract the synthesized CloudFormation Template
  const template = Template.fromStack(stack);

  // 3. Assert a DynamoDB Table exists with strict security properties
  template.hasResourceProperties('AWS::DynamoDB::Table', {
    SSESpecification: {
      SSEEnabled: true,
    },
    PointInTimeRecoverySpecification: {
      PointInTimeRecoveryEnabled: true,
    }
  });
  
  // 4. Assert exact counts (Ensure we didn't spin up multiple tables)
  template.resourceCountIs('AWS::DynamoDB::Table', 1);
});
```

---

## 🚀 3. Testing in HashiCorp CDKTF (Terraform)

CDKTF uses the exact same conceptual approach but maps against Terraform Providers rather than CloudFormation definitions. It utilizes the `cdktf/testing` module.

Instead of asserting against `AWS::DynamoDB::Table`, you assert against the native Terraform resource name (e.g., `aws_dynamodb_table`).

### Fine-Grained Assertions (CDKTF Example)

```typescript
import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest"; // Injects custom Jest matchers
import { MyDatabaseStack } from "../lib/database-stack";
import { DynamodbTable } from "@cdktf/provider-aws/lib/dynamodb-table";

describe("Database Stack Security Unit Tests", () => {
  it("Should provision strictly ONE DynamoDB table that is encrypted", () => {
    // 1. Synthesize the Terraform JSON in memory
    const app = Testing.app();
    const stack = new MyDatabaseStack(app, "test-stack");
    const synthesized = Testing.synth(stack);
    
    // 2. Assert Terraform Resource configurations natively
    expect(synthesized).toHaveResourceWithProperties(DynamodbTable, {
      server_side_encryption: {
        enabled: true
      },
      point_in_time_recovery: {
        enabled: true
      }
    });

    // 3. Assert exact resource counts
    expect(synthesized).toHaveResource(DynamodbTable); // Ensure at least 1 exists
  });
});
```

---

## 📸 4. Snapshot Testing (The "God Mode" Refactoring Tool)

Both CDK and CDKTF support **Snapshot Testing**. 
A snapshot test takes the *entire* generated CloudFormation or Terraform JSON payload and saves it natively into a `__snapshots__` directory. 

On subsequent test runs, Jest compares the newly synthesized JSON against the saved snapshot exactly line-by-line.

**Why is this incredibly powerful?**
If you aggressively refactor a massive, 1,000-line monolithic TypeScript module down into 5 smaller cleaner modules, the resulting infrastructure output should theoretically remain **identical**. The snapshot test guarantees that your refactoring did not accidentally mutate, delete, or add *any* underlying cloud resources.

### CDKTF Snapshot Example:
```typescript
import { Testing } from "cdktf";
import { MyEksClusterStack } from "../lib/eks-stack";

it("The EKS Cluster infrastructure matches the previously approved snapshot", () => {
  const app = Testing.app();
  const stack = new MyEksClusterStack(app, "test-eks");
  
  // Validates the synth output EXACTLY matches the committed snapshot!
  expect(Testing.synth(stack)).toMatchSnapshot();
});
```

### AWS CDK Snapshot Example:
```typescript
import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { MyEksClusterStack } from '../lib/eks-stack';

test('The EKS Cluster infrastructure matches the previously approved snapshot', () => {
  const app = new cdk.App();
  const stack = new MyEksClusterStack(app, 'TestEks');
  const template = Template.fromStack(stack);
  
  expect(template.toJSON()).toMatchSnapshot();
});
```

## Summary
By using `aws-cdk-lib/assertions` or `cdktf/testing`, Platform Teams establish strictly enforced guardrails inside the CI pipeline natively bypassing the need to deploy infrastructure or run external parsing binaries. If the TypeScript unit test fails compiling the JSON, the deploy stops.
