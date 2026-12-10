output "edge_security_group_id" {
  description = "Attach to the public reverse-proxy tier only; do not attach to the database."
  value = aws_security_group.peoplecore_edge.id
}
