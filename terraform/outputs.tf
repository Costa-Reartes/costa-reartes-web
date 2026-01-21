output "alb_url" {
  value = aws_lb.web.dns_name
}
