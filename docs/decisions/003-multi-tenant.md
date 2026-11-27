# ADR 003 — Isolamento por loja

**Status** Aceito para a fundação técnica.

**Contexto** Um usuário pode pertencer a mais de uma loja. Catálogo e estoque pertencem a uma loja específica.

**Decisão** Compartilhar o schema PostgreSQL e manter `store_id` nos dados da loja. Usar chaves compostas para restringir vínculos entre entidades de catálogo, estoque e membros. Verificar o contexto e a permissão da loja na API quando os módulos comerciais forem implementados.

**Consequências** O banco rejeita vínculos cruzados. A autorização no servidor e filtros de tenant em cada consulta continuam necessários para proteger leituras e gravações. A política de revogação de membros com histórico será definida com a autenticação.
