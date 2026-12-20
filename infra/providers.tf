provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project   = "cloudops-hub"
      ManagedBy = "terraform"
    }
  }
}