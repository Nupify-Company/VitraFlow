# Requisitos do MVP

A RN Imports é a primeira loja. A plataforma deverá permitir que lojistas administrem sua identidade visual, catálogo de calçados e estoque. O painel e a vitrine seguem os designs aprovados pelo cliente.

## Catálogo e estoque

- O lojista poderá administrar múltiplas lojas por meio de vínculos e permissões.
- Cada produto pertence a uma loja e representa um modelo e cor. Variações usam numeração brasileira inteira ou fracionada e têm quantidade exata.
- Produtos ocultos ou excluídos logicamente ficam fora da vitrine. Para um produto publicado, a disponibilidade será calculada pelo estoque das variações ativas.
- A venda será negociada pelo WhatsApp. O lojista dará baixa manual, com saldo não negativo e histórico obrigatório.
- As imagens serão armazenadas em Object Storage quando o fluxo de upload for implementado.

## Vitrine

- O consumidor navega sem conta.
- A sacola de interesses fica no navegador e não reserva estoque.
- Pedidos registrados, pagamentos, entregas e assinaturas estão fora do MVP descrito aqui.
