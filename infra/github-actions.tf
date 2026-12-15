# ---------------------------------------------------------------------------
# Deploy pelo GitHub Actions com OIDC (sem chaves de acesso guardadas no GitHub)
#
# O GitHub emite um token de curta duração para cada execução do workflow.
# A AWS confia nesse token (provedor OIDC) e entrega credenciais temporárias
# do papel abaixo, só para pushes na branch main deste repositório.
# ---------------------------------------------------------------------------

# Provedor OIDC do GitHub. Só pode existir um por conta: se outro projeto já
# tiver criado, importe-o em vez de criar (terraform import).
resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

# Quem pode assumir o papel: só o workflow deste repositório, rodando na main.
# O GitHub envia o "sub" com os IDs numéricos do dono e do repositório
# (repo:dono@id/nome@id:ref:refs/heads/main); a comparação é exata (StringEquals).
data "aws_iam_policy_document" "github_trust" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github.arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:${var.github_repository}:ref:refs/heads/main"]
    }
  }
}

resource "aws_iam_role" "github_deploy" {
  name                 = "${var.bucket_prefix}-github-deploy"
  description          = "GitHub Actions - deploy do conteudo do portfolio (S3 + invalidacao do CloudFront)"
  assume_role_policy   = data.aws_iam_policy_document.github_trust.json
  max_session_duration = 3600
}

# O que o papel pode fazer: só o necessário para publicar o conteúdo
data "aws_iam_policy_document" "github_deploy" {
  statement {
    sid       = "ListSiteBucket"
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.site.arn]
  }

  statement {
    sid       = "WriteSiteObjects"
    actions   = ["s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.site.arn}/*"]
  }

  statement {
    sid       = "InvalidateCache"
    actions   = ["cloudfront:CreateInvalidation", "cloudfront:GetInvalidation"]
    resources = [aws_cloudfront_distribution.site.arn]
  }
}

resource "aws_iam_role_policy" "github_deploy" {
  name   = "deploy-site"
  role   = aws_iam_role.github_deploy.id
  policy = data.aws_iam_policy_document.github_deploy.json
}
