# Presentations & Pitch Deck: Migrating to CDKTF

*This document is a targeted presentation outline designed for a DevOps Lead to logically pitch the adoption of CDKTF to Junior Engineers who are comfortable with AWS & Terraform, but intimidated by TypeScript and full-stack paradigms.*

---

## 🎙️ Slide 1: The Pain of Scaling HCL (The Problem)
**Talking Track:** 
"Everyone here is great at Terraform. But as our AWS footprint has grown, we are hitting the limits of HCL. We have massive `main.tf` files with thousands of lines of code. We are copying and pasting modules. We are using clunky `dynamic` blocks and `for_each` loops that are hard to read. We have no way to natively *Unit Test* our infrastructure before we deploy it. If we make a typo in a variable mapping, we don't find out until `terraform plan` or `apply` crashes."

## 🎙️ Slide 2: The Solution: Infrastructure as *Software*
**Talking Track:**
"We are moving from Infrastructure-as-*Code* (IaC) to Infrastructure-as-*Software*. We are going to use **CDKTF (Cloud Development Kit for Terraform)**. It allows us to write our Terraform using a real programming language: TypeScript. 
We get auto-complete in our IDEs, strong type-checking (it catches errors *before* we run `terraform plan`), native `for` loops, and the ability to bundle massive AWS architectures into a single reusable Class."

## 🎙️ Slide 3: What Stays Exactly the Same? (Comfort Zone)
**Talking Track:**
"I know learning TypeScript sounds scary, but the core of what you do **does not change**:
1. **Terraform State**: We still use `.tfstate`. We still use S3/DynamoDB remote state lockers.
2. **Terraform Providers**: We still use the exact same HashiCorp AWS Provider. Everything you know about `aws_iam_role` or `aws_vpc` translates 1-to-1.
3. **The Deployment Engine**: CDKTF literally just translates our TypeScript into standard Terraform JSON, and then runs `terraform apply` under the hood."

## 🎙️ Slide 4: What Changes? (The Learning Curve)
**Talking Track:**
"There are only three major changes we have to master:
1. **The CLI**: Instead of `terraform plan`, we type `cdktf diff`. Instead of `terraform apply`, we type `cdktf deploy`.
2. **The Syntax**: Instead of HCL `resource "aws_s3_bucket" "main" {}`, we write `new S3Bucket(this, "main", {})`.
3. **Testing**: We will start writing Jest Unit Tests. If you build a Database module, you will write a 5-line test asserting it has encryption enabled. The pipeline will automatically block unencrypted databases without us needing to do manual UI reviews."

## 🎙️ Slide 5: The Master Learning Plan
**Talking Track:**
"We have built a completely tailored learning repository (The `CDK_Learning_Plan`). It skips the fluff of web development and focuses *only* on the TypeScript you need to know for Terraform. It even includes a dual AWS CDK vs CDKTF serverless API project so you can see exactly how the syntax translates line-by-line."

---

## 💡 Anticipated Q&A from Juniors

### Q: "I don't know JavaScript or TypeScript. Do I need to take a webdev course?"
**A:** "No. You only need to learn about 10% of TypeScript. You need to know how to declare variables (`const`), how to iterate loops (`Array.map`), and how to instantiate a Class (`new Construct`). You are not building web apps; you are just configuring structured JSON payloads."

### Q: "Where do my Terraform modules go?"
**A:** "We stop writing HCL modules entirely. Modules become TypeScript 'Custom Constructs'. We will publish them as internal NPM packages, and you will just `npm install @our-company/secure-vpc` and use it."

### Q: "How do I debug a failed deployment?"
**A:** "If you get a Red error during compilation (`tsc`), it's a TypeScript error (likely a missing required property). If you get an error during `cdktf deploy`, it is a standard AWS API / Terraform apply error. You will be able to check the generated `cdktf.out` folder which contains the raw `cdk.tf.json` file if you ever need to read pure Terraform to figure out what broke."
