# AWS CDKTF with TypeScript: The DevOps Migration Guide

This document is specifically tailored for Senior AWS DevOps Engineers who already master HashiCorp Configuration Language (HCL) and Terraform, mapping out a direct transition path to mastering the AWS Cloud Development Kit for Terraform (CDKTF) using TypeScript.

## 🎯 Phase 1: Paradigm Shift - HCL vs. CDKTF
### 1.1 The Synthesis Model
- **Concept**: CDKTF does **NOT** replace Terraform. It *synthesizes* TypeScript into JSON-based Terraform configuration files (`cdk.tf.json`). 
- **Under the Hood**: The standard `terraform init`, `terraform plan`, and `terraform apply` commands are still executed natively by the compiler behind the scenes.
- **Mental Shift**: Stop thinking in raw text blocks. Start thinking in Object-Oriented Programming (OOP) classes and native memory references.

### 1.2 TypeScript Crash Course for DevOps
Before writing infrastructure, master these TS constructs:
- **Lexical Scoping**: `let` vs `const` vs `var`.
- **Typing Strictness**: Interfaces, Enums, and basic primitive types (`String`, `Number`, `boolean`).
- **OOP Basics**: Classes, Constructors, `extends`, and Interface implementations.
- **Dependency Management**: Migrating away from HCL `module` blocks towards standard `npm install` packages and ES6 `import`/`export` syntax.

---

## 🛠 Phase 2: Project Initialization & Configuration
### 2.1 The CDKTF CLI
- Install globally: `npm install --global cdktf-cli`
- Initialize standard AWS TS App: `cdktf init --template="typescript" --providers="aws@~>5.0"`
- **Core Commands to Master**: `cdktf synth`, `cdktf diff` (equivalent to plan), and `cdktf deploy` (equivalent to apply).

### 2.2 Anatomy of a CDKTF App
- **App**: `new App()` acts as the global root of your infrastructure tree.
- **Stack**: Maps exactly to a standard `terraform.tfstate` file boundary. `class MyStack extends TerraformStack`.
- **Constructs**: Standard AWS resources initiated inside your Stack constructor.

### 2.3 Managing State & Backends natively
- Drop `backend.tf`.
- Define remote backend state directly within the TypeScript constructor natively utilizing the `S3Backend` or `RemoteBackend` constructs imported from `cdktf` core package.

---

## 🔄 Phase 3: Translating HCL Constructs to TypeScript
### 3.1 Resolving Resources & Data Sources
- **HCL**: `resource "aws_vpc" "main" { ... }`
- **TS**: `const vpc = new Vpc(this, "MyVpc", { ... })`
- **Cross-Resource Referencing**: No more string interpolation (`${aws_vpc.main.id}`). Pass objects elegantly: `vpcId: vpc.id`.

### 3.2 Loops and Iterations
- Replace Terraform `count` and `for_each`.
- Utilize pure TypeScript ES6 loops natively inside the constructor: `[1, 2, 3].map(az => new Subnet(this, "Subnet" + az, {...}))`

### 3.3 Conditionals and Dynamic Blocks
- Terraform ternary operators (`var.is_prod ? x : y`) become native Typescript `if/else` logic dictating whether a `new Construct()` gets instantiated entirely.
- Complex `dynamic {}` blocks simply become standard string maps (`Map<string, any>`) dynamically joined array lists before being passed to construct interfaces.

---

## 🏗 Phase 4: Advanced Architectures & Organization
### 4.1 Reusable Custom Constructs (L2/L3 equivalents)
- **Concept**: Stop writing repetitive TF Modules. Write custom TypeScript Classes encapsulating highly opinionated, secure AWS architectures.
- **Example**: `export class SecureEksCluster extends Construct { ... }` natively bundling VPC bindings, Node IAM roles, mapping KMS encryptions, and logging buckets intrinsically under one reusable npm object.

### 4.2 Cross-Stack References
- Moving resources gracefully between totally distinct Remote State files (e.g. `NetworkStack` -> `AppStack`).
- CDKTF utilizes "Cross-Stack References" parsing native Terraform Outputs and implicit Data source retrieval seamlessly during compilation.

---

## 🛡 Phase 5: Testing & CI/CD Pipelines
### 5.1 Infrastructure Unit Testing (Jest)
- Harness the power of Software Engineering for your IaC.
- Utilize `"cdktf/testing"` and `jest` to synthesize the JSON config directly into memory locally, explicitly parsing assertions mapping configurations without building anything on AWS.
- *Example*: `expect(Testing.synth(stack)).toHaveResourceWithProperties(S3Bucket, { block_public_acls: true })`

### 5.2 CI/CD Integration (GitHub Actions)
- Define standard Node pipelines configuring OIDC bindings towards AWS.
- Run `npm ci`, `npm run compile`.
- Execute `cdktf diff` automatically natively embedding PR comments using `tf-summarizer` tools.
- Finally execute `cdktf deploy --auto-approve` executing deployment cycles elegantly post-merge.
