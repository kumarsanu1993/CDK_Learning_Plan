# E2E Infrastructure via Construct Hierarchy (AWS CDK vs HashiCorp CDKTF)

This repository serves as a **Master Technical Blueprint** for understanding, executing, and testing Object-Oriented Infrastructure across native AWS tools (CloudFormation) and HashiCorp tools (Terraform), while scaling from simple L1 resources to massive L3 Architectural Patterns.

---

## 🏗️ The Construct Hierarchy (L1, L2, L3)
Both CDK and CDKTF leverage "Constructs", which are simply TypeScript classes acting as blueprints for Cloud Architecture. 

### `lib/L1/`: Raw Level 1 Constructs
- **Concept:** Exact 1-to-1 mappings of the underlying Cloud API. No abstractions, no automatic IAM roles, zero safety rails.
- **When to use:** When you need ultra-granular control over a new AWS service that does not yet possess a high-level wrapper.
- **Reference:** See `aws-cdk/lib/L1/l1-api-stack.ts` (mapping `CfnRole` manually) vs `cdktf/lib/L1/l1-api-stack.ts` (mapping pure `IamRole` manually).

### `lib/L2/`: Standard Level 2 Constructs
- **Concept:** Opinionated wrappers providing sensible defaults. These constructs completely eliminate boilerplate like explicitly coding `LambdaBasicExecutionRole` bindings or figuring out internal `AssumeRole` policies.
- **When to use:** This constitutes 90% of your daily platform engineering workload.
- **Reference:** In native CDK, this is the `lambda.Function` construct natively. In CDKTF, we explicitly built a reusable generic Typescript module: `class CdktfServerlessFunction` (see `cdktf/lib/L2/l2-api-stack.ts`).

### `lib/L3/`: Architectural Patterns ("God Mode" Constructs)
- **Concept:** Classes that bundle *multiple* L2 constructs into a singular, highly opinionated, massively scalable enterprise architecture pattern. 
- **When to use:** When an enterprise wants developers to simply say `new Microservice()` and have it organically spin up a Load Balancer, VPC, WAF, and Fargate Cluster identically every single time flawlessly mapped.
- **Reference:** See the `CdktfMicroservicePattern` class. One line of code builds a HTTP API, `$default` Deployment Stage, Lambda integration bindings, `{proxy+}` greedy routing rules, and the function payload itself natively.

---

## 🧪 Validating Infrastructure through Unit Tests

You do not need to deploy to AWS to know your configuration is completely broken. Both architectures feature native TypeScript **Jest** integration testing validating JSON synthesis structurally. Code is provided natively!

### Executing Tests on AWS CDK (CloudFormation engine)
1. `cd e2e-project/aws-cdk`
2. `npm install`
3. `npm run test`
*It utilizes `aws-cdk-lib/assertions` evaluating the output CloudFormation templates explicitly looking for `AWS::Lambda::Function` constraints.*

### Executing Tests on HashiCorp CDKTF (Terraform engine)
1. `cd e2e-project/cdktf`
2. `npm install`
3. `npm run test`
*It utilizes `cdktf/testing` sequentially analyzing the underlying `cdk.tf.json` executing assertions looking specifically for `aws_lambda_function` properties spanning all L1, L2, and L3 modules natively!*

---

## 🚀 Synthesizing and Deploying 

If you wish to spin up this infrastructure explicitly against your active AWS CLI profile:

### AWS CDK CLI Toolkit
```bash
cd e2e-project/aws-cdk
npm install
npx cdk synth L3-ArchitecturalPatterns-Stack
npx cdk deploy L3-ArchitecturalPatterns-Stack
```

### CDKTF CLI Toolkit
```bash
cd e2e-project/cdktf
npm install
npm run get # Generates AWS Provider Native Bindings locally
npx cdktf synth
npx cdktf deploy cdktf-l3-architecture-patterns
```
