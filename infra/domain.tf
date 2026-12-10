# Domínio próprio (opcional). Só é usado quando var.domain_name está preenchido.
# Reaproveita o que já existe na conta: o certificado no ACM (us-east-1) e a zona no Route 53.
# Nada aqui cria certificado ou zona; só os registros A/AAAA que apontam para o CloudFront.

data "aws_route53_zone" "site" {
  count = local.use_domain ? 1 : 0
  name  = var.hosted_zone_name
}

# Certificado já emitido no ACM. O CloudFront só aceita certificados de us-east-1.
data "aws_acm_certificate" "site" {
  count       = local.use_domain ? 1 : 0
  provider    = aws.us_east_1
  domain      = var.domain_name
  statuses    = ["ISSUED"]
  most_recent = true
}

# allow_overwrite: se já existir um registro A/AAAA (ex.: apontando para a distribuição antiga),
# ele passa a apontar para a nova em vez de dar erro.
resource "aws_route53_record" "alias" {
  for_each = local.use_domain ? toset(["A", "AAAA"]) : toset([])

  zone_id         = data.aws_route53_zone.site[0].zone_id
  name            = var.domain_name
  type            = each.value
  allow_overwrite = true

  alias {
    name                   = aws_cloudfront_distribution.site.domain_name
    zone_id                = aws_cloudfront_distribution.site.hosted_zone_id
    evaluate_target_health = false
  }
}
