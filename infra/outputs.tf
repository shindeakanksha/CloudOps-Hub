output "vpc_id" {
  description = "ID of the VPC"
  value       = aws_vpc.main.id
}

output "public_subnet_id" {
  description = "ID of the public subnet"
  value       = aws_subnet.public_a.id
}

output "security_group_id" {
  description = "ID of the web security group"
  value       = aws_security_group.web.id
}

output "instance_id" {
  description = "ID of the EC2 server"
  value       = aws_instance.server.id
}

output "instance_public_ip" {
  description = "Public IP of the EC2 server (changes when the server is stopped and started)"
  value       = aws_instance.server.public_ip
}

output "ecr_repository_urls" {
  description = "URLs of the ECR repositories"
  value       = { for name, repo in aws_ecr_repository.app : name => repo.repository_url }
}

output "github_actions_role_arn" {
  description = "IAM role that GitHub Actions assumes through OIDC"
  value       = aws_iam_role.github_actions.arn
}

output "server_ip" {
  description = "Fixed public IP of the server (Elastic IP)"
  value       = aws_eip.server.public_ip
}