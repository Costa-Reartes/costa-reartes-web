resource "aws_acm_certificate" "web_cert" {
  domain_name       = var.domain_name
  validation_method = "DNS"
  lifecycle {
    create_before_destroy = true
  }

  tags = {
    Name        = "${local.service_name}-${var.environment_short_name}-cert"
    Environment = var.environment_short_name
  }
}

resource "aws_route53_record" "web_cert_validation" {
  depends_on = [aws_acm_certificate.web_cert]

  allow_overwrite = true
  name            = tolist(aws_acm_certificate.web_cert.domain_validation_options)[0].resource_record_name
  records         = [tolist(aws_acm_certificate.web_cert.domain_validation_options)[0].resource_record_value]
  type            = tolist(aws_acm_certificate.web_cert.domain_validation_options)[0].resource_record_type
  zone_id         = local.route53_hosted_zone_id
  ttl             = 60
}

resource "aws_acm_certificate_validation" "web_cert_validation" {
  depends_on              = [aws_route53_record.web_cert_validation]
  certificate_arn         = aws_acm_certificate.web_cert.arn
  validation_record_fqdns = [aws_route53_record.web_cert_validation.fqdn]
}
