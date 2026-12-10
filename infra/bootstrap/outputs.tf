output "state_bucket" {
  description = "Nome do bucket do state, para o backend do infra/main.tf."
  value       = aws_s3_bucket.state.bucket
}

output "backend_config" {
  description = "Bloco pronto para o backend do infra/main.tf."
  value       = <<-EOT
    backend "s3" {
      bucket       = "${aws_s3_bucket.state.bucket}"
      key          = "portfolio/terraform.tfstate"
      region       = "${var.region}"
      use_lockfile = true
    }
  EOT
}
