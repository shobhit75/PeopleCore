variable "aws_region" {
  type    = string
  default = "ap-south-1"
}
variable "vpc_id" {
  type        = string
  description = "Existing VPC ID; this module does not create a VPC."
}
variable "allowed_https_cidrs" {
  type        = list(string)
  description = "Explicit trusted ingress CIDRs. Do not use 0.0.0.0/0 for administrative endpoints."
  validation {
    condition     = length(var.allowed_https_cidrs) > 0
    error_message = "At least one restricted ingress CIDR is required."
  }
}
variable "tags" {
  type    = map(string)
  default = { Project = "PeopleCore", ManagedBy = "Terraform" }
}