data "terraform_remote_state" "core" {
  backend = "s3"
  config = {
    bucket = "prode360-terraform-states"
    key    = "${var.environment_short_name}/infra-core.tfstate"
    region = local.aws_region
  }
}

data "terraform_remote_state" "backend" {
  backend = "s3"

  config = {
    bucket = "prode360-terraform-states"
    key    = "${var.environment_short_name}/backend.tfstate"
    region = local.aws_region
  }
}

data "aws_route53_zone" "main" {
  name         = "prode360.com"
  private_zone = false
}
