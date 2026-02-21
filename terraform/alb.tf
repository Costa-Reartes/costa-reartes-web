resource "aws_security_group" "alb_sg" {
  name        = "${local.service_name}-${var.environment_short_name}-alb-sg"
  vpc_id      = data.terraform_remote_state.core.outputs.vpc_id
  description = "Allow HTTP and HTTPS access to the ALB"

  ingress {
    description = "Allow HTTP (port 80)"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "Allow HTTPS (port 443)"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
    description = "Allow all outbound traffic"
  }

  tags = {
    Name        = "${local.service_name}-${var.environment_short_name}-alb-sg"
    Project     = local.service_name
    Environment = var.environment_short_name
    ManagedBy   = "Terraform"
  }
}

resource "aws_lb" "web" {
  name               = "${local.service_name}-${var.environment_short_name}-alb"
  internal           = false
  load_balancer_type = "application"
  subnets            = data.terraform_remote_state.core.outputs.public_subnet_ids
  security_groups    = [aws_security_group.alb_sg.id]
}

resource "aws_lb_target_group" "web" {
  name        = "${local.service_name}-${var.environment_short_name}-tg"
  port        = 3000
  protocol    = "HTTP"
  vpc_id      = data.terraform_remote_state.core.outputs.vpc_id
  target_type = "ip"
}

resource "aws_lb_listener" "web_http" {
  load_balancer_arn = aws_lb.web.arn
  port              = 80
  protocol          = "HTTP"

  default_action {
    type = "redirect"

    redirect {
      port        = "443"
      protocol    = "HTTPS"
      status_code = "HTTP_301"
    }
  }
}


resource "aws_lb_listener" "web_https" {
  load_balancer_arn = aws_lb.web.arn
  port              = 443
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-2016-08"
  certificate_arn   = aws_acm_certificate.web_cert.arn

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.web.arn
  }

  depends_on = [
    aws_acm_certificate_validation.web_cert_validation,
    aws_lb_target_group.web
  ]
}
