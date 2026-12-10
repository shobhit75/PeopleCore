# Terraform infrastructure track

This directory is reserved for environment-specific infrastructure modules. No cloud resources are provisioned by this repository yet.

Before adding a provider-backed deployment:
1. Select the target cloud and region with the project owner.
2. Pin provider versions and commit the dependency lock file.
3. Use remote state with encryption, access controls and state locking.
4. Keep secrets out of variables, tfvars and state; use a secret manager.
5. Define separate development/staging/production environments.
6. Add network segmentation: private database, restricted ingress, least-privilege service identities.
7. Add backup retention, restore testing, monitoring and cost budgets.
8. Require plan review and approval before apply; never auto-apply production from a pull request.

The Nginx example is a reverse-proxy reference only. Certificates, DNS, firewall and upstream services must be configured in the selected environment.