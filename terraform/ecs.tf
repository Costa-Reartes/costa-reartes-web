resource "aws_ecs_cluster" "web" {
  name = "${local.service_name}-${var.environment_short_name}-cluster"
}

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
      ],
      environment = [
        {
          name  = "NEXT_PUBLIC_PRODE360_BACKEND_URL"
          value = "http://${data.terraform_remote_state.backend.outputs.alb_url}"
        }
      ]
    }
  ])
}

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

  depends_on = [aws_lb_listener.web_http]
}
