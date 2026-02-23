# 🚀 Shift-Left Deployments: Establishing Secure CI/CD Pipelines

Transitioning from local laptop CLI deployments towards an automated **Continuous Integration and Continuous Deployment (CI/CD)** pipeline is exactly where Infrastructure-as-Software proves its immense value.

This pipeline explicitly enforces **Shift-Left Security**, **Zero-Trust Access Management**, and **OWASP Compliance** automatically on every single Pull Request before code can ever physically merge to the `main` branch.

---

## 🔒 1. Zero-Trust Access Management (OIDC)

Never store long-lived static IAM Access Keys inside GitHub Repository Secrets. It is a massive enterprise security violation. 
We strictly enforce **OpenID Connect (OIDC)** authentication mapping GitHub directly to an AWS IAM Role via short-lived, federated STS tokens seamlessly.

**Prerequisite:** You must have an OIDC Identity Provider setup in AWS pointing to `token.actions.githubusercontent.com`.

Inside our GitHub Workflow, we bind AWS credentials natively using repository secrets and strictly lock `permissions`:
```yaml
permissions:
  id-token: write # CRITICAL: This allows GitHub explicitly to request the OIDC JWT Token

- name: Configure AWS Credentials (Zero-Trust)
  uses: aws-actions/configure-aws-credentials@v4
  with:
    role-to-assume: ${{ secrets.AWS_ROLE_ARN }}
    aws-region: ${{ secrets.AWS_REGION || 'us-east-1' }}
```

---

## 🛡️ 2. Shift-Left Security & OWASP Integration

Before our IaC can even attempt to authenticate against AWS, we systematically execute multiple parallel security testing gateways:

### Gate 1: Secret Scanning (TruffleHog)
* **What it does**: Scans your active git commit diff organically explicitly looking for leaked AWS Access keys, Slack webhooks, or hardcoded passwords utilizing entropy analytics.
* **Why it matters**: Zero-Trust. If a Junior Engineer accidentally leaves an AWS secret key hardcoded into `L1ApiStack.ts`, the pipeline catches it physically and blocks the PR instantly.

### Gate 2: Software Composition Analysis (OWASP `npm audit`)
* **What it does**: Native SCA executing against your `package-lock.json` mappings.
* **Why it matters**: Because CDKTF and CDK utilize NPM modules (like `@cdktf/provider-aws`), they are susceptible to supply chain attacks. `npm audit --audit-level=high` guarantees we never merge vulnerable upstream providers natively.

### Gate 3: Native Jest Assertions
* **What it does**: Executes our custom `cdk` or `cdktf` assertions explicitly enforcing architectural logic computationally (e.g., verifying `count == 1`).

### Gate 4: Static Application Security Testing for IaC (Checkov)
* **What it does**: Checkov aggressively parses the natively generated JSON payloads *following* the `npx synth` execution command.
* **Why it matters**: It verifies that standard AWS infrastructure guidelines are intact natively (ensuring S3 buckets aren't marked `PublicRead`, DynamoDB spans Point In Time Recovery, and Security Groups lack `0.0.0.0/0` ingress vectors) without having to manually sift through configuration arrays natively.

---

## 🚦 3. Execution & Workflow Interfacing

We have natively baked these CI/CD configurations squarely into this repository spanning both Terraform and CloudFormation frameworks seamlessly:
* 👉 **AWS CDK Secure Pipeline**: [`.github/workflows/aws-cdk-pipeline.yml`](./.github/workflows/aws-cdk-pipeline.yml)
* 👉 **HashiCorp CDKTF Secure Pipeline**: [`.github/workflows/cdktf-pipeline.yml`](./.github/workflows/cdktf-pipeline.yml)

### Manual Destroy Safeguards
Inside the GitHub Actions UI "Run Workflow" dropdown, you can explicitly toggle the pipeline parameter to **`destroy`**. 
The yaml organically recognizes this state variable (`github.event.inputs.action`), bypasses standard Jest evaluation blocks natively, and triggers `npx cdk destroy --force` instantly terminating orphaned AWS architectures efficiently directly from the dashboard avoiding manual local executions.
