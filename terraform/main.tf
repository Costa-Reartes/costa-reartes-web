terraform {
  required_version = ">= 1.5.0"

  backend "s3" {
    bucket         = "prode360-terraform-states"
    key            = "${var.environment_short_name}/web.tfstate"
    region         = "us-east-1"
    dynamodb_table = "prode360-terraform-locks"
    encrypt        = true
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = local.aws_region

  default_tags {
    tags = {
      Project     = local.service_name
      Environment = var.environment_short_name
      ManagedBy   = "Terraform"
    }
  }
}
