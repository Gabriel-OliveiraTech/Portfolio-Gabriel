output "site_url" {
  value = local.use_domain ? "https://${var.domain_name}" : "https://${aws_cloudfront_distribution.site.domain_name}"
}

output "bucket_name" {
  value = aws_s3_bucket.site.bucket
}

output "distribution_id" {
  value = aws_cloudfront_distribution.site.id
}

output "github_actions_role_arn" {
  description = "Papel que o GitHub Actions assume via OIDC (variável AWS_ROLE_ARN no GitHub)."
  value       = aws_iam_role.github_deploy.arn
}
