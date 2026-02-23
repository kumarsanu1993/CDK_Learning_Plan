# TypeScript Basics for DevOps Engineers (CDKTF Context)

If you have spent your career writing declarative Terraform (HCL) or YAML, shifting to an imperative, Object-Oriented programming language like TypeScript can feel overwhelming. However, you do **not** need to become a full-stack web developer. You only need to master the subset of TypeScript used to provision AWS infrastructure via the Cloud Development Kit (CDKTF).

This guide maps the foundational HCL concepts you know natively into their explicit TypeScript equivalents.

---

## 1. Variable Assignment: `let` vs `const`
In Terraform, variables are somewhat immutable unless passed around or manipulated in `locals {}`. In TypeScript, you declare explicitly whether a variable can be changed.

* **`const`**: The value cannot be reassigned. (You will use this 95% of the time for defining CDKTF resources).
* **`let`**: The value can be reassigned later.

```typescript
// Terraform: locals { env = "production" }
const environment = "production"; 

// Only use 'let' if you plan to mutate the variable mathematically or logically later.
let instanceCount = 3;
if (environment === "production") {
    instanceCount = 5;
}
```

---

## 2. Strong Typing: Interfaces (Replacing `variable {}` maps)
In Terraform, you define complex variables using `type = object({...})`. In TypeScript, this is achieved structurally using **Interfaces**. Interfaces define the strict "shape" of an object. If you pass an object missing a required property, the TypeScript compiler fails instantly (before you ever deploy to AWS).

```typescript
// Terraform:
// variable "vpc_config" {
//   type = object({
//     cidr_block = string
//     enable_dns = bool
//   })
// }

// TypeScript:
interface VpcConfig {
  cidrBlock: string;
  enableDns: boolean;
  tags?: Record<string, string>; // The "?" means this property is optional
}

// Using the Interface:
const myVpc: VpcConfig = {
  cidrBlock: "10.0.0.0/16",
  enableDns: true
};
```

---

## 3. Object-Oriented Basics: Classes, Constructors, and `this`
CDKTF entirely utilizes Object-Oriented Programming (OOP) architectures. 

* **Class**: A blueprint. (Think of this as a Terraform `module {}`).
* **Constructor**: The function that automatically runs when the class is instantiated. (Think of this as the main body of your `main.tf` logic mapping inputs).
* **`this`**: Refers to the current class/scope context. When building a resource, CDKTF needs to know *where* to place it. Passing `this` binds the resource specifically to the surrounding Stack/Construct tree.

```typescript
import { Construct } from "constructs";
import { Vpc } from "@cdktf/provider-aws/lib/vpc";

// You are building a custom, reusable "Module" by extending the base Construct.
export class SecureNetwork extends Construct {
  
  // The Constructor takes three parameters:
  // 1. scope: The parent tree it belongs to (usually 'this')
  // 2. id: The logical TF name ("main_vpc")
  // 3. config: Any variables passing into the module
  constructor(scope: Construct, id: string, config: VpcConfig) {
    super(scope, id); // Always initialize the parent class first

    // This provisions the actual AWS VPC bound to 'this' module.
    new Vpc(this, "VpcResource", {
      cidrBlock: config.cidrBlock,
      enableDnsSupport: config.enableDns
    });
  }
}
```

---

## 4. Dependencies: `import` / `export` vs `module {}`
Terraform utilizes `source = "git::..."` or public registry definitions to pull external dependencies. 
TypeScript utilizes Node Package Manager (NPM).

* You install an AWS provider via terminal: `npm install @cdktf/provider-aws`
* You bring it into your file using `import`.
* If you write a custom file locally (e.g., `SecureNetwork.ts`), you must `export` the class so other files can `import` it.

```typescript
// Importing an external native AWS resource (Data Source vs Resource)
import { DataAwsAmi } from "@cdktf/provider-aws/lib/data-aws-ami";
import { Instance } from "@cdktf/provider-aws/lib/instance";

// Importing a custom class written in a sibling file
import { SecureNetwork } from "./SecureNetwork";
```

---

## 5. String Interpolation (Replacing `${...}`)
Terraform relies heavily on string interpolation natively parsing attribute outputs (e.g., `vpc_id = ${aws_vpc.main.id}`). 

TypeScript utilizes "Template Literals" mapping strings gracefully using backticks `` ` `` and `${}`. However, when passing resource attributes across CDKTF objects, you just pass the explicit object property properties directly!

```typescript
// Terraform:
// Name = "web-server-${var.env}"
// vpc_id = aws_vpc.main.id

// TypeScript:
// 1. Combining strings uses Backticks
const serverName = `web-server-${environment}`;

// 2. Passing resource IDs is organic (no strings attached)
new Instance(this, "Web", {
  ami: "ami-12345",
  instanceType: "t3.micro",
  vpcSecurityGroupIds: [mySecurityGroup.id], // Passing the raw property!
  tags: {
    Name: serverName,
  }
});
```

---

## 6. Loops: `Array.map()` vs Terraform `count` / `for_each`
Terraform loops heavily rely on HCL metadata blocks like `for_each = var.subnets`. TypeScript natively integrates standard array functions internally without metadata blocks.

The `.map()` function is your best friend. It iterates natively over an array, executing the logic internally producing matching Construct definitions.

```typescript
// Terraform:
// resource "aws_subnet" "main" {
//   count      = length(var.availability_zones)
//   cidr_block = cidrsubnet("10.0.0.0/16", 8, count.index)
//   availability_zone = var.availability_zones[count.index]
// }

// TypeScript:
const availabilityZones = ["us-east-1a", "us-east-1b", "us-east-1c"];

// Automatically provisions 3 subnets seamlessly:
availabilityZones.map((az, index) => {
  new Subnet(this, `Subnet-${az}`, {
    vpcId: myVpc.id,
    cidrBlock: `10.0.${index}.0/24`,
    availabilityZone: az
  });
});
```

---

## Summary
By mastering these TypeScript fundamentals, CDKTF transforms infrastructure from static scripts into inherently testable, reusable software architecture frameworks natively avoiding repetitive YAML/HCL duplication constraints natively across massive mono-repos.
