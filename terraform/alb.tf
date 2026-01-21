resource "aws_security_group" "alb_sg" {
  name        = "${local.service_name}-${var.environment_short_name}-alb-sg"
  vpc_id      = data.terraform_remote_state.core.outputs.vpc_id
  description = "Allow HTTP access"

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_security_group" "web_sg" {
  name        = "${local.service_name}-${var.environment_short_name}-sg"
  vpc_id      = data.terraform_remote_state.core.outputs.vpc_id
  description = "Allow traffic from ALB"

  ingress {
    from_port       = 3000
    to_port         = 3000
    protocol        = "tcp"
    security_groups = [aws_security_group.alb_sg.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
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
    type             = "forward"
    target_group_arn = aws_lb_target_group.web.arn
  }
}
