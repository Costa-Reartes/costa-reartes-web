locals {
  service_name           = "prode360-web"
  aws_region             = "us-east-1"
  route53_hosted_zone_id = "Z097039020EF4K08BZYAP"
}

variable "environment_short_name" {
  type        = string
  description = "Short name for environment (devl, prod)"
}

variable "web_image" {
  description = "Docker image URI for the web app"
  default     = ""
  type        = string
}

variable "tags" {
  type        = map(string)
  description = "Default tags for all resources"
  default     = {}
}

variable "domain_name" {
  description = "Full domain name for this environment (e.g., prode360.devl.com or prode360.com)"
  type        = string
}
