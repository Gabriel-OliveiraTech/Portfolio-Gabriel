variable "region" {
  description = "Região do bucket do state. Use a mesma do backend no infra/main.tf."
  type        = string
  default     = "us-east-1"
}

variable "aws_profile" {
  description = "Perfil do AWS CLI a usar (null = credenciais padrão)."
  type        = string
  default     = null
}

variable "state_bucket_name" {
  description = "Nome do bucket do state. Precisa ser único no mundo; é o mesmo usado no backend do infra/main.tf."
  type        = string
  default     = "gabrieloliveira-cloud-tfstate"
}
