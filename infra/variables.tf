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