resource "aws_route53_zone" "main" {
  name = var.domain_name

  tags = {
    Name        = "${local.service_name}-${var.environment_short_name}-route53-zone"
    Project     = local.service_name
    Environment = var.environment_short_name
    ManagedBy   = "Terraform"
  }
}
