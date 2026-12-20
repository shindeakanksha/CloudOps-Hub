terraform {
  backend "s3" {
    bucket       = "cloudops-tfstate-203565787075"
    key          = "cloudops-hub/terraform.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}