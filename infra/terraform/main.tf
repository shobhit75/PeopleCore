resource "aws_security_group" "peoplecore_edge" {
  name_prefix = "peoplecore-edge-"
  description = "HTTPS ingress for PeopleCore reverse proxy; app and database ports remain private."
  vpc_id = var.vpc_id

  ingress {
    description = "HTTPS from explicitly approved CIDRs"
    from_port = 443
    to_port = 443
    protocol = "tcp"
    cidr_blocks = var.allowed_https_cidrs
  }

  egress {
    description = "Outbound updates and explicitly managed upstream connectivity"
    from_port = 0
    to_port = 0
    protocol = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = var.tags
  lifecycle { create_before_destroy = true }
}
