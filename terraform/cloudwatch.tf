resource "aws_cloudwatch_log_group" "ecs_web" {
  name              = "/ecs/${local.service_name}-${var.environment_short_name}"
  retention_in_days = 30

  tags = {
    Name        = "${local.service_name}-${var.environment_short_name}-log-group"
    Project     = local.service_name
    Environment = var.environment_short_name
    ManagedBy   = "Terraform"
  }
}
