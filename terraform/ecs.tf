#########################################
# ECS Cluster
#########################################
resource "aws_ecs_cluster" "web" {
  name = "${local.service_name}-${var.environment_short_name}-cluster"
}

#########################################
# IAM Role para ECS Task Execution
#########################################
resource "aws_iam_role" "ecs_task_execution_role" {
  name = "${local.service_name}-${var.environment_short_name}-ecs-task-execution-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = "sts:AssumeRole"
      Principal = {
        Service = "ecs-tasks.amazonaws.com"
      }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "ecs_task_execution_policy" {
  role       = aws_iam_role.ecs_task_execution_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

#########################################
# ECS Task Definition
#########################################
resource "aws_ecs_task_definition" "web" {
  family                   = "${local.service_name}-${var.environment_short_name}"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "256"
  memory                   = "512"
  execution_role_arn       = aws_iam_role.ecs_task_execution_role.arn
  task_role_arn            = aws_iam_role.ecs_task_execution_role.arn

  container_definitions = jsonencode([
    {
      name      = "web"
      image     = var.web_image
      essential = true

      portMappings = [
        {
          containerPort = 3000
          hostPort      = 3000
          protocol      = "tcp"
        }
      ]

      environment = [
        {
          name  = "PRODE360_BACKEND_URL"
          value = "http://${data.terraform_remote_state.backend.outputs.alb_dns_name}"
        }
      ]

      logConfiguration = {
        logDriver = "awslogs"
        options = {
          awslogs-group         = aws_cloudwatch_log_group.ecs_web.name
          awslogs-region        = local.aws_region
          awslogs-stream-prefix = "ecs"
        }
      }
    }
  ])
}

#########################################
# ECS Service
#########################################
resource "aws_ecs_service" "web" {
  name            = "${local.service_name}-${var.environment_short_name}"
  cluster         = aws_ecs_cluster.web.id
  task_definition = aws_ecs_task_definition.web.arn
  desired_count   = 1
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = data.terraform_remote_state.core.outputs.private_subnet_ids
    assign_public_ip = false
    security_groups  = [aws_security_group.web_sg.id]
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.web.arn
    container_name   = "web"
    container_port   = 3000
  }

  depends_on = [
    aws_lb_listener.web_http,
    aws_lb_listener.web_https,
    aws_acm_certificate_validation.web_cert_validation
  ]
}

resource "aws_security_group" "web_sg" {
  name        = "${local.service_name}-${var.environment_short_name}-web-sg"
  vpc_id      = data.terraform_remote_state.core.outputs.vpc_id
  description = "Allow traffic from ALB"

  ingress {
    from_port   = 3000
    to_port     = 3000
    protocol    = "tcp"
    cidr_blocks = [data.terraform_remote_state.core.outputs.vpc_cidr_block]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
