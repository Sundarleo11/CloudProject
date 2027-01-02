# Dev AWS deployment

This directory contains a CloudFormation stack for a development environment.
It creates a VPC, an internet-facing NLB reachable only from CloudFront's
origin-facing managed prefix list, ECS/Fargate services, ECR repositories,
Cloud Map service discovery, a private S3 frontend bucket, CloudFront, a JWT
secret, and CloudWatch log groups. It intentionally does not create RDS;
Authorization and Pensioner Detail continue to use their H2 defaults.

The stack uses one NAT Gateway and one Fargate task per service. NAT Gateway,
NLB, Fargate, CloudFront requests, and ECR storage have ongoing AWS costs. This
is a dev starting point, not a production-ready high-availability setup.

## GitHub Actions prerequisites

1. In the AWS account, configure the GitHub OIDC identity provider
   `token.actions.githubusercontent.com` if it is not already present.
2. Create a dedicated IAM role for this repository's GitHub Actions deployment.
   Its trust policy should restrict the audience to `sts.amazonaws.com` and the
   subject to this GitHub environment:

   ```text
   repo:Sundarleo11/CloudProject:environment:dev
   ```

   The role needs permission to deploy this CloudFormation stack and the AWS
   resources declared in it, push to its five ECR repositories, upload the
   frontend bucket, invalidate its CloudFront distribution, and pass the ECS
   task execution role to ECS. Keep this role dedicated to dev and limit access
   to this repository and the `pms-dev` stack where AWS supports resource-level
   restrictions. Do not use long-lived AWS access keys.
3. In GitHub, create a `dev` environment and configure these **variables**
   (not secrets):

   | Variable | Value |
   |---|---|
   | `AWS_REGION` | AWS region for the dev stack; choose one with at least two Availability Zones |
   | `AWS_ROLE_ARN` | ARN of the dedicated OIDC role |
   | `CLOUDFRONT_ORIGIN_PREFIX_LIST_ID` | ID of the AWS-managed CloudFront origin-facing prefix list in that region |

   Find the prefix-list ID with AWS CLI:

   ```sh
   aws ec2 describe-managed-prefix-lists \
     --filters Name=prefix-list-name,Values=com.amazonaws.global.cloudfront.origin-facing \
     --query 'PrefixLists[0].PrefixListId' \
     --output text \
     --region <your-region>
   ```

## Deploy behavior

`.github/workflows/ci-cd.yml` runs Maven tests, Angular tests/build, Docker image
builds, and `cfn-lint` for pull requests. A push to `main` runs the same checks
before deploying dev.

On its first run, the workflow:

1. Creates the network, NLB, ECR repositories, S3 bucket, CloudFront
   distribution, and supporting resources with `DeployServices=false`.
2. Builds and pushes the five backend images, tagged with the commit SHA and
   GitHub run attempt.
3. Updates the stack with `DeployServices=true`, creating/updating ECS services.
4. Builds Angular, uploads the browser bundle to S3, and invalidates CloudFront.
5. Checks the authorization health endpoint through CloudFront.

Later deployments reuse the stack and deploy new image tags. The SPA's
`index.html` is uploaded with no-cache headers; hashed static assets get a
long-lived cache header.

The generated frontend URL is the CloudFront `*.cloudfront.net` URL; Route 53
is not used. CloudFront serves the Angular app from S3 and forwards the API path
behaviors to the NLB. The NLB forwards TCP port 80 to the API Gateway task on
port `8155`. Its security group only accepts CloudFront origin-facing
addresses, and its target health check uses the gateway's management port
`8156`.

## Known dev limitations

- H2 is in-memory and data is lost when its task restarts.
- The gateway currently hosts the Eureka registry; keep its desired count at
  one until registry topology is redesigned.
- There is no custom domain or ACM certificate in this stack.
- This template does not configure production alarms, backups, WAF, autoscaling,
  or a production database.
- The versioned frontend bucket and ECR repositories may need their contents
  removed before deleting the stack. Deleting a stack does not itself empty
  versioned S3 objects or ECR image repositories.
