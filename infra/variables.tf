variable "region" {
  description = "Região do bucket. Mantenha us-east-1 se for usar domínio próprio (ACM do CloudFront)."
  type        = string
  default     = "us-east-1"
}

variable "aws_profile" {
  description = "Perfil do AWS CLI a usar (null = credenciais padrão)."
  type        = string
  default     = null
}

variable "bucket_prefix" {
  description = "Prefixo do nome do bucket; um sufixo aleatório é adicionado."
  type        = string
  default     = "portfolio-gabriel"
}

variable "price_class" {
  description = "PriceClass_All inclui os edge locations da América do Sul (São Paulo)."
  type        = string
  default     = "PriceClass_All"
}

variable "domain_name" {
  description = "Domínio do site, ex.: gabrieloliveira-cloud.com.br. Vazio = usa o domínio *.cloudfront.net."
  type        = string
  default     = "gabrieloliveira-cloud.com.br"
}

variable "hosted_zone_name" {
  description = "Zona hospedada no Route 53 que contém o domain_name."
  type        = string
  default     = "gabrieloliveira-cloud.com.br"
}

variable "github_repository" {
  description = "Repositório autorizado a publicar pelo GitHub Actions, no formato do token OIDC: dono@id/nome@id. Os IDs numéricos não mudam, então renomear ou recriar um repositório com o mesmo nome não herda a permissão."
  type        = string
  default     = "Gabriel-OliveiraTech@92640958/Portfolio-Gabriel@1491579748"
}
