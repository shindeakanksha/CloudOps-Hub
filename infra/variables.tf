variable "aws_region" {
  description = "AWS region for all resources"
  type        = string
  default     = "ap-south-1"
}
variable "name" {
  description = "Name prefix for all resources"
  type        = string
  default     = "cloudops-tf"
}

variable "vpc_cidr" {
  description = "Address range of the VPC"
  type        = string
  default     = "10.1.0.0/16"
}

variable "public_subnet_cidr" {
  description = "Address range of the public subnet"
  type        = string
  default     = "10.1.1.0/24"
}

variable "my_ip_cidr" {
  description = "Your public IP in CIDR form. Only this IP can use SSH. Example: 203.0.113.5/32"
  type        = string

  validation {
    condition     = can(cidrhost(var.my_ip_cidr, 0)) && endswith(var.my_ip_cidr, "/32")
    error_message = "Use a single IP in CIDR form, like 203.0.113.5/32."
  }
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.small"
}

variable "key_name" {
  description = "Name of an existing EC2 key pair, used for SSH"
  type        = string
  default     = "cloudops-key"
}

variable "root_volume_size" {
  description = "Size of the root disk in GiB"
  type        = number
  default     = 20
}

variable "github_repo_subject" {
  description = "GitHub repository as it appears in the OIDC identity: owner@ownerID/repo@repoID"
  type        = string
  default     = "shindeakanksha@130740213/CloudOps-Hub@1479214300"
}