output "cloudfront_domain_name" {
  value = aws_cloudfront_distribution.web.domain_name
}

output "s3_bucket_name" {
  value = aws_s3_bucket.web.bucket
}

output "frontend_backend_url" {
  value = local.backend_url
}
