# AWS CDKTF & CDK - The Master Learning Plan

Welcome to the **CDK Learning Plan** repository! This project is a comprehensive guide specifically tailored for Senior AWS DevOps Engineers transitioning from static HashiCorp Configuration Language (HCL) or YAML templates, toward full Object-Oriented Infrastructure-as-Code (IaC) architectures utilizing TypeScript.

This repository encompasses both the exact theoretical learning material and the raw, real-world **End-To-End (E2E) Architectural deployments** comparing natively executed AWS CDK against HashiCorp's CDKTF.

---

## 📚 Technical Reading Guides

Start your journey here by reviewing the provided technical documents step-by-step:

1. **[00 - AWS CDKTF Learning Plan](./00-aws-cdktf-learning-plan.md)**: Foundational roadmap outlining the migration path from standard HCL to TypeScript synthesis. *(Also available to explicitly download as a [Microsoft Word Document](./AWS-CDKTF-Learning-Plan.docx))*
2. **[01 - TypeScript Basics for CDKTF](./01-typescript-basics-for-cdktf.md)**: A crash course explicitly mapping HCL `locals`, `count`, and interpolation variables squarely into native TypeScript `Interfaces`, `Array.map()`, and ES6 string templates.
3. **[02 - Core Components](./02-aws-cdk-core-components.md)**: Understanding exactly what the Construct Hierarchy means from `App` down towards exact `Stack` instantiations. 
4. **[03 - AWS CDK vs CDKTF](./03-aws-cdk-vs-cdktf.md)**: An expert-level architectural comparison contrasting AWS CloudFormation capabilities versus Terraform's multi-cloud execution DAG natively.
5. **[04 - Testing and Assertions](./04-testing-and-assertions.md)**: Detailed guidance on utilizing tools like **Jest** to test your infrastructure natively verifying secure properties.
6. **[05 - Local Environment Setup & Debugging](./05-local-environment-setup-and-debugging.md)**: A targeted guide for juniors migrating from standard `terraform` binaries to Node.js workflows. Covers `package.json`, TypeScript compilers, and CDKTF state lockers natively.
7. **[06 - GitHub Actions CI/CD Workflows](./06-github-actions-cicd-setup.md)**: Establishes a Shift-Left secure Deployment Pipeline using OIDC architecture strictly integrating `Jest` unit tests blocking unencrypted assets natively inside PR code reviews.
8. **[Master Presentation Deck: CDK vs CDKTF](./Master-Presentation-Deck-CDK-and-CDKTF.md)**: A complete, professional, phase-driven pitch deck/script for DevOps Leads. Explicitly covers the exact organizational migration spanning beginner concepts, intermediate architecture (L1/L2/L3), and advanced Shift-Left Unit Testing integrations.

---

## 🚀 The End-to-End Practical Implementation: L1, L2, L3

The highlight of this repository is the **[e2e-project](./e2e-project/)** folder. It physically executes the entirety of everything explained in the documentation above. We have generated a scalable Serverless Task API (Gateway + Multi-Lambda Router) dynamically provisioned twice: Once utilizing Native **AWS CDK** and again distinctly utilizing **HashiCorp CDKTF**.

Inside the `/e2e-project`, you will find architecture vividly decomposed explicitly into our 3 core Constructs:

* **[Level 1 (L1) Constructs](./e2e-project/README.md#libl1-raw-level-1-constructs)**: We manually map exhaustive 1-to-1 CloudFormation/Terraform API bindings writing identical low-level resources organically.
* **[Level 2 (L2) Constructs](./e2e-project/README.md#libl2-standard-level-2-constructs)**: We write custom reusable Typescript Modules seamlessly burying messy repetitive boilerplate. 
* **[Level 3 (L3) God Patterns](./e2e-project/README.md#libl3-architectural-patterns-god-mode-constructs)**: Using precisely 1 line of code to deploy complex HTTP APIs wrapped completely alongside underlying integrations organically bypassing manual constraints entirely.

---

### 🧪 Executing Unit Tests Natively

Inside this codebase, you can explicitly run unit tests against our L1, L2, and L3 infrastructure constructs natively checking validity without authenticating towards AWS.

**Testing the AWS CDK Approach:**
```bash
cd e2e-project/aws-cdk
npm install
npm run test
```

**Testing the HashiCorp CDKTF Approach:**
```bash
cd e2e-project/cdktf
npm install
npm run test
```
