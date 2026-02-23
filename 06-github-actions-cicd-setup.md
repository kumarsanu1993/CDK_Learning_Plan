# 🚀 Shift-Left Deployments: Establishing GitHub Actions CI/CD 

Transitioning from local laptop CLI deployments towards an automated **Continuous Integration and Continuous Deployment (CI/CD)** pipeline is exactly where Infrastructure-as-Software proves its immense value.

With CDKTF and AWS CDK, we no longer need complicated third-party bash scripts wrapper-tools (like Terragrunt hooks) to run security checks. We simply run `npm run test` natively mapping directly against the standard Node.js ecosystem!

---

## 🔒 1. AWS Authentication (OIDC is Mandatory)

Never store long-lived static IAM Access Keys inside GitHub Repository Secrets. It is a massive security compliance violation. 
We strictly enforce **OpenID Connect (OIDC)** authentication mapping GitHub directly to an AWS IAM Role via federated tokens.

**Prerequisite:** You must already have an OIDC Identity Provider setup in AWS pointing to `token.actions.githubusercontent.com`.

Inside your GitHub Workflow, you map AWS credentials securely mapping a token exchange:
```yaml
permissions:
  id-token: write # CRITICAL: This is required for OIDC

# ... Later in steps ...
- name: Configure AWS Credentials
  uses: aws-actions/configure-aws-credentials@v4
  with:
    role-to-assume: arn:aws:iam::123456789012:role/GithubActionsDeploymentRole
    aws-region: us-east-1
```

---

## 🏗️ 2. The AWS CDK Workflow Pipeline

The native AWS execution behaves cleanly handling `aws-cdk-lib` bindings dynamically compiling straight to CloudFormation JSON artifacts.

**Pipeline Flow:**
1. Clone the repo (`actions/checkout@v4`).
2. Boot Node.js 18.
3. `npm install` (Installs `aws-cdk-lib` and your Jest testing framework).
4. `npm run test` (Fails the build absolutely explicitly if an engineer forgot to encrypt an S3 bucket or map an L1 CFN role policy correctly).
5. `npx cdk synth` (Generates physical output mapping).
6. *(Deploy phase)* `npx cdk deploy --all --require-approval never`.

---

## 🛠️ 3. The HashiCorp CDKTF Workflow Pipeline

The CDKTF deployment flow relies on both **Node.js** (to execute TypeScript) AND the **HashiCorp Terraform CLI** (to natively evaluate provider JSON payloads and `.tfstate` executions natively).

**Pipeline Flow:**
1. Clone the repo (`actions/checkout@v4`).
2. Setup Node.js 18.
3. Setup Terraform setup utilizing `hashicorp/setup-terraform@v3` (To ensure the machine has the `terraform` Go binary ready natively).
4. `npm install` (Installs `@cdktf/provider-aws` natively).
5. `npm run get` (CRITICAL: You must execute `get` locally to strictly download underlying provider bindings locally explicitly).
6. `npm run test` (Executes the exact identical Jest Assertions native logic ensuring Terraform configurations meet baseline patterns).
7. `npx cdktf synth` (Compiles the `./stacks` array payloads strictly formatting `cdk.tf.json`).
8. *(Deploy phase)* `npx cdktf deploy --auto-approve`.

---

## 🚦 4. View Built-in Workflows Right Now!

We have successfully pre-baked these CI/CD configurations directly natively into this repository so you can read exactly how they map natively:
* 👉 **AWS CDK Pipeline Definition**: [`.github/workflows/aws-cdk-pipeline.yml`](./.github/workflows/aws-cdk-pipeline.yml)
* 👉 **HashiCorp CDKTF Pipeline Definition**: [`.github/workflows/cdktf-pipeline.yml`](./.github/workflows/cdktf-pipeline.yml)
