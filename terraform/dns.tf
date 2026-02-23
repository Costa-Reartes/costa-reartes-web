resource "aws_route53_record" "web_dns" {
  zone_id = local.route53_hosted_zone_id
  name    = var.domain_name
  type    = "A"

  alias {
    name                   = aws_lb.web.dns_name
    zone_id                = aws_lb.web.zone_id
    evaluate_target_health = true
  }

  depends_on = [aws_lb.web]
}
