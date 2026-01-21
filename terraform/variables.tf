locals {
  service_name = "prode360-web"
  aws_region   = "us-east-1"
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
