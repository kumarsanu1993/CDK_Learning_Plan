#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';

import { L1ApiStack } from '../lib/L1/l1-api-stack';
import { L2ApiStack } from '../lib/L2/l2-api-stack';
import { L3ApiStack } from '../lib/L3/l3-api-stack';

const app = new cdk.App();

// You can synthesize each level independently to observe the resulting CloudFormation payload!
new L1ApiStack(app, 'L1-RawCloudFormation-Stack', {
  env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION },
});

new L2ApiStack(app, 'L2-StandardConstructs-Stack', {
  env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION },
});

new L3ApiStack(app, 'L3-ArchitecturalPatterns-Stack', {
  env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION },
});
