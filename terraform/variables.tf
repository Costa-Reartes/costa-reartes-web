locals {
  service_name = "prode360-web"
  aws_region   = "us-east-1"
  backend_url  = "http://${data.terraform_remote_state.backend.outputs.backend_alb_dns_name}"
}

variable "environment_short_name" {
  description = "Environment short name (e.g. devl, prod)"
  type        = string
}

variable "domain_name" {
  description = "Optional custom domain for CloudFront (e.g. app.prode360.com)"
  type        = string
  default     = ""
}
