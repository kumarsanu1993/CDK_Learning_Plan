# CDKTF Environment Setup & State Troubleshooting

For engineers migrating from HashiCorp Configuration Language (HCL) and standard `terraform` binaries, the local ecosystem for TypeScript/CDKTF requires an explicit paradigm shift. 

---

## 💻 1. The Pre-Requisite Toolchain 

You will no longer rely solely on downloading the `terraform` Go binary. You are pivoting to a Node.js software engineering environment.
* **`node`** (JavaScript Runtime): Required for the TypeScript compiler and execution. Install **Node v18 or v20 LTS**. We recommend using `nvm` (Node Version Manager).
* **`npm`** (Node Package Manager): Bundled with Node.js. Used to install all underlying libraries (`aws-cdk-lib`, `@cdktf/provider-aws`, etc.) natively replacing HashiCorp Terraform Registry modules.
* **`terraform`**: The CLI is still required! The CDKTF Node environment simply wraps the Terraform executable locally. 

**Global Installation**:
```bash
npm install --global cdktf-cli
```

---

## 📦 2. Demystifying the Project Directory

When you run `cdktf init --template="typescript" --providers="aws@~>5.0"`, you will see files that look completely alien. **Do not panic.** Here is exactly what they do:

### `package.json`
* **What it is**: Your project manifest. It defines all dependencies cleanly mapped.
* **Terraform Equivalent**: It is identical conceptually to the `versions.tf` provider block mapping. Every time you pull a repository, you must run `npm install` first.

### `package-lock.json`
* **What it is**: Locks down the exact, granular transitive dependency versions natively. Highly critical.
* **Terraform Equivalent**: `.terraform.lock.hcl`.

### `tsconfig.json`
* **What it is**: The configuration telling the Typescript Compiler exactly how aggressively strict it should be regarding types (`strictNullChecks: true`). Do not touch this unless you specifically know what compilation parameters to mutate.

### `cdktf.json`
* **What it is**: The direct configuration file bridging CDKTF to Terraform.
* **Key Command**: The `app` field (`npx ts-node main.ts`) tells the execution context where the exact TypeScript entry file is loaded when you run `cdktf deploy`.

---

## 🧩 3. State Management in CDKTF

One of the greatest points of confusion. Does CDKTF use `terraform.tfstate`? **Yes, exactly the same.**

Because CDKTF is strictly a synthesizer built on top of the generic Terraform API engine, your pipeline natively retains all local state and remote back ends precisely standard.

### Local State vs Remote State (`backend.tf`)
In HCL, you define state inside a `terraform { backend "s3" {} }` block in `backend.tf`.
In CDKTF, you define state natively inside the Stack Class via the native `S3Backend` constructor.

```typescript
import { TerraformStack, S3Backend } from "cdktf";
import { Construct } from "constructs";

export class ProductionStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // This configures the remote terraform backend to S3 identically!
    new S3Backend(this, {
      bucket: "company-terraform-states-bucket",
      key: "microservices/prod/terraform.tfstate",
      region: "us-east-1",
      dynamodbTable: "terraform-locks",
    });
  }
}
```

---

## 🐛 4. The Two Types of Errors (Debugging)

When adopting CDKTF, you will trigger builds that fail in the console. You must distinguish between **TypeScript Errors** and **Terraform Execution Errors**.

### Type 1: Synthesis Compilation Errors (TypeScript Errors)
* **When**: Happens when you run `cdktf synth` or automatically run `tsc`.
* **Example**: `Property 'cidrBlock' is missing in type...`
* **Cause**: TypeScript caught a configuration logic error locally. You forgot to pass a required variable to an AWS VPC construct natively. 
* **Fix**: The build stopped locally. Update your `main.ts` or `lib/*` configuration map. No changes occurred on AWS.

### Type 2: Provisioning Execution Errors (Terraform Errors)
* **When**: Happens when you run `cdktf deploy`.
* **Example**: `Error: Error creating S3 bucket: BucketAlreadyExists: The requested bucket name is not available.`
* **Cause**: TypeScript compiled your configuration perfectly. But when CDKTF handed the JSON to Terraform, the AWS API physically rejected the underlying infrastructure deployment.
* **Fix**: Treat this identically to a standard Terraform execution conflict. 

### The Ultimate Diagnostic Tool: `cdktf.out/`
Behind the scenes, the CDKTF compiler spits out a folder called `cdktf.out`.
Inside `cdktf.out/stacks/YOUR-STACK-ID/` sits a file named **`cdk.tf.json`**. 
If you ever feel lost debugging a complex mapping issue explicitly inside TypeScript constructs, open `cdk.tf.json`. It is purely 1-to-1 standard Terraform schema configurations JSON format. You can execute raw `terraform validate` commands directly inside the `/stacks/` folder locally mapping issues!
