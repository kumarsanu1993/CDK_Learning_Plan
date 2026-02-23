import { App } from "cdktf";
import { L1TaskApiStack } from "./lib/L1/l1-api-stack";
import { L2TaskApiStack } from "./lib/L2/l2-api-stack";
import { L3TaskApiStack } from "./lib/L3/l3-api-stack";

const app = new App();

// Execute specific Stacks generating completely decoupled underlying Terraform `.tfstate` outputs natively!
new L1TaskApiStack(app, "cdktf-l1-raw-resources");
new L2TaskApiStack(app, "cdktf-l2-custom-constructs");
new L3TaskApiStack(app, "cdktf-l3-architecture-patterns");

app.synth();
