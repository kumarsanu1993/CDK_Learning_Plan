# End-To-End API Project: AWS CDK vs HashiCorp CDKTF

This directory contains a complete End-To-End (E2E) Serverless project featuring a Frontend Proxy entrypoint integrating through an **API Gateway** connected directly into **multiple isolated AWS Lambda** functions triggered based upon specific HTTP routing (GET vs POST).

It provides a 1-to-1 comparison of the exact same architectural components provisioned entirely via native AWS CDK and HashiCorp CDKTF.

## 🏗️ Architecture Design
- **Frontend Entrypoint:** API Gateway HTTP/REST Endpoint acting as a reverse-proxy (Handling CORS automatically).
- **Backend Compute:** AWS Lambda (Node20).
- **Use Case:** A "Task Management System" where the Frontend issues HTTP requests managing specific backend state.
  - `POST /tasks`: Triggers the `CreateTaskHandler` securely writing data payloads.
  - `GET /tasks`: Triggers the `GetTasksHandler` returning JSON payloads.

---

## 🚀 1. Executing the AWS CDK Approach
The native AWS CDK abstracts massive swaths of the API Gateway logic utilizing L2 Custom Hooks (`api.root.addResource()`).

### Execution:
1. `cd aws-cdk`
2. `npm install`
3. `npx cdk synth` (Check `cdk.out/` to view the synthesized massive CloudFormation standard JSON template).
4. *(Optional)* `npx cdk deploy`

---

## 🛠️ 2. Executing the HashiCorp CDKTF Approach
CDKTF relies on the Terraform AWS Provider heavily mapping APIs exactly to HTTP integrations, deploying Lambdas by binding Raw IAM roles explicitly parsing `.zip` asset packages utilizing `#cdktf/TerraformAsset`.

### Execution:
1. `cd cdktf`
2. `npm install`
3. `npm run get` (Downloads local bindings for the AWS Provider).
4. `npx cdktf synth` (Check `cdktf.out/` to view the `cdk.tf.json` underlying file for Terraform execution).
5. *(Optional)* `npx cdktf deploy`

### 💡 Core Takeaways Analysing the Codebases:
- Native AWS CDK handles **IAM Service Bindings automatically.** The `apigateway.LambdaIntegration(createTaskLambda)` implicitly tells CloudFormation to generate `lambda:InvokeFunction` permissions behind the scenes!
- HashiCorp CDKTF requires **explicit resource definitions**. You must explicitly define `IamRole`, `IamRolePolicyAttachment`, and `LambdaPermission` natively, identically reflecting standard HCL logic translated explicitly into Typescript constructs.
