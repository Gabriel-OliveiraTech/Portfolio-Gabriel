terraform {
  required_version = ">= 1.6"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.69" # 6.69+ traz o aws_pricingplanmanager_subscription (planos do CloudFront)
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }

  # State remoto no S3. O bucket é criado pelo infra/bootstrap/ (rode-o antes).
  # Depois do bootstrap, descomente e rode "terraform init" (com -migrate-state, se já houver state local).
  # backend "s3" {
  #   bucket       = "gabrieloliveira-cloud-tfstate"
  #   key          = "portfolio/terraform.tfstate"
  #   region       = "us-east-1"
  #   use_lockfile = true
  # }
}

provider "aws" {
  region  = var.region
  profile = var.aws_profile

  default_tags {
    tags = {
      Project   = "portfolio"
      ManagedBy = "terraform"
    }
  }
}

# WAF do CloudFront, certificado do ACM e planos do CloudFront ficam sempre em us-east-1
provider "aws" {
  alias   = "us_east_1"
  region  = "us-east-1"
  profile = var.aws_profile

  default_tags {
    tags = {
      Project   = "portfolio"
      ManagedBy = "terraform"
    }
  }
}

locals {
  site_dir   = "${path.module}/../site"
  use_domain = var.domain_name != ""

  content_types = {
    html  = "text/html; charset=utf-8"
    css   = "text/css; charset=utf-8"
    js    = "application/javascript; charset=utf-8"
    json  = "application/json"
    svg   = "image/svg+xml"
    png   = "image/png"
    jpg   = "image/jpeg"
    jpeg  = "image/jpeg"
    webp  = "image/webp"
    ico   = "image/x-icon"
    pdf   = "application/pdf"
    txt   = "text/plain; charset=utf-8"
    woff2 = "font/woff2"
  }

  # Cache por tipo. O deploy invalida o CloudFront, então a CDN pode guardar por 1 dia (s-maxage).
  # HTML/CSS/JS: o navegador revalida a cada visita (ETag, resposta 304 barata) para nunca ficar desatualizado.
  # Fontes não mudam: 1 ano. Imagens e PDF: 1 dia no navegador.
  cache_revalidate = "public, max-age=0, s-maxage=86400, must-revalidate"
  cache_by_ext = {
    html  = local.cache_revalidate
    css   = local.cache_revalidate
    js    = local.cache_revalidate
    json  = local.cache_revalidate
    txt   = local.cache_revalidate
    woff2 = "public, max-age=31536000, immutable"
  }
  cache_default = "public, max-age=86400"

  site_files = fileset(local.site_dir, "**")
}

resource "random_id" "suffix" {
  byte_length = 4
}

# ---------------------------------------------------------------------------
# S3: bucket privado, só o CloudFront lê
# ---------------------------------------------------------------------------
resource "aws_s3_bucket" "site" {
  bucket = "${var.bucket_prefix}-${random_id.suffix.hex}"
}

resource "aws_s3_bucket_public_access_block" "site" {
  bucket                  = aws_s3_bucket.site.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_ownership_controls" "site" {
  bucket = aws_s3_bucket.site.id
  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "site" {
  bucket = aws_s3_bucket.site.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_versioning" "site" {
  bucket = aws_s3_bucket.site.id
  versioning_configuration {
    status = "Enabled"
  }
}

# Mantém só as 5 versões antigas mais recentes de cada arquivo por 30 dias
resource "aws_s3_bucket_lifecycle_configuration" "site" {
  bucket = aws_s3_bucket.site.id
  rule {
    id     = "expire-old-versions"
    status = "Enabled"
    filter {}
    noncurrent_version_expiration {
      noncurrent_days           = 30
      newer_noncurrent_versions = 5
    }
  }
  depends_on = [aws_s3_bucket_versioning.site]
}

data "aws_iam_policy_document" "site" {
  statement {
    sid       = "AllowCloudFrontRead"
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.site.arn}/*"]

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.site.arn]
    }
  }
}

resource "aws_s3_bucket_policy" "site" {
  bucket     = aws_s3_bucket.site.id
  policy     = data.aws_iam_policy_document.site.json
  depends_on = [aws_s3_bucket_public_access_block.site]
}

# Arquivos do site
resource "aws_s3_object" "site" {
  for_each = local.site_files

  bucket        = aws_s3_bucket.site.id
  key           = each.value
  source        = "${local.site_dir}/${each.value}"
  etag          = filemd5("${local.site_dir}/${each.value}")
  content_type  = lookup(local.content_types, lower(element(split(".", each.value), length(split(".", each.value)) - 1)), "application/octet-stream")
  cache_control = lookup(local.cache_by_ext, lower(element(split(".", each.value), length(split(".", each.value)) - 1)), local.cache_default)
}

# ---------------------------------------------------------------------------
# CloudFront com OAC
# ---------------------------------------------------------------------------
resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "${aws_s3_bucket.site.bucket}-oac"
  description                       = "OAC for portfolio bucket"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

data "aws_cloudfront_cache_policy" "optimized" {
  name = "Managed-CachingOptimized"
}

data "aws_cloudfront_response_headers_policy" "security" {
  name = "Managed-SecurityHeadersPolicy"
}

resource "aws_cloudfront_distribution" "site" {
  enabled             = true
  is_ipv6_enabled     = true
  comment             = "Portfolio - Gabriel Andrade de Oliveira"
  default_root_object = "index.html"
  price_class         = var.price_class
  web_acl_id          = aws_wafv2_web_acl.site.arn # obrigatório no plano Free
  aliases             = local.use_domain ? [var.domain_name] : []

  origin {
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_id                = "s3-site"
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  default_cache_behavior {
    target_origin_id           = "s3-site"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.optimized.id
    response_headers_policy_id = data.aws_cloudfront_response_headers_policy.security.id
  }

  # Página inexistente volta para a home (S3 privado responde 403)
  custom_error_response {
    error_code            = 403
    response_code         = 404
    response_page_path    = "/index.html"
    error_caching_min_ttl = 60
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = !local.use_domain
    acm_certificate_arn            = local.use_domain ? data.aws_acm_certificate.site[0].arn : null
    ssl_support_method             = local.use_domain ? "sni-only" : null
    minimum_protocol_version       = local.use_domain ? "TLSv1.2_2021" : null
  }
}

# ---------------------------------------------------------------------------
# WAF: o plano Free exige um web ACL (escopo CLOUDFRONT, em us-east-1)
# Regras gerenciadas pela AWS, sugeridas na documentação como proteção básica.
# ---------------------------------------------------------------------------
resource "aws_wafv2_web_acl" "site" {
  provider    = aws.us_east_1
  name        = "${var.bucket_prefix}-waf"
  description = "Web ACL do portfolio - regras gerenciadas da AWS"
  scope       = "CLOUDFRONT"

  default_action {
    allow {}
  }

  dynamic "rule" {
    for_each = ["AWSManagedRulesCommonRuleSet", "AWSManagedRulesAmazonIpReputationList", "AWSManagedRulesKnownBadInputsRuleSet"]
    content {
      name     = rule.value
      priority = rule.key

      override_action {
        none {}
      }

      statement {
        managed_rule_group_statement {
          vendor_name = "AWS"
          name        = rule.value
        }
      }

      visibility_config {
        cloudwatch_metrics_enabled = true
        metric_name                = rule.value
        sampled_requests_enabled   = true
      }
    }
  }

  visibility_config {
    cloudwatch_metrics_enabled = true
    metric_name                = "${var.bucket_prefix}-waf"
    sampled_requests_enabled   = true
  }
}

# ---------------------------------------------------------------------------
# Plano Free do CloudFront (preço fixo, sem cobrança por uso excedente)
# Inclui a distribuição, o WAF e, com domínio, a zona do Route 53.
# Enquanto a distribuição estiver no plano, a AWS bloqueia excluí-la; o Terraform
# cancela a assinatura antes (ela depende da distribuição).
# ---------------------------------------------------------------------------
resource "aws_pricingplanmanager_subscription" "site" {
  provider    = aws.us_east_1
  plan_family = "CloudFront"
  plan_tier   = "FREE"

  resource_arns = concat(
    [aws_cloudfront_distribution.site.arn, aws_wafv2_web_acl.site.arn],
    local.use_domain ? [data.aws_route53_zone.site[0].arn] : [],
  )
}

# Limpa o cache do CloudFront sempre que algum arquivo do site mudar
resource "terraform_data" "invalidate" {
  triggers_replace = [for f in local.site_files : filemd5("${local.site_dir}/${f}")]

  provisioner "local-exec" {
    command = "aws cloudfront create-invalidation --distribution-id ${aws_cloudfront_distribution.site.id} --paths '/*' ${var.aws_profile != null ? "--profile ${var.aws_profile}" : ""}"
  }

  depends_on = [aws_s3_object.site]
}
