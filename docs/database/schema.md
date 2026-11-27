# Modelo inicial — VitraFlow

PostgreSQL 17, Drizzle ORM. Cada produto representa um modelo/cor de calçado; variações representam tamanhos BR (inteiros ou meios números, até 60). Estoque por quantidade, sem reserva na sacola, baixa manual após negociação no WhatsApp. Não há tabela de vendas nesta fase.

UUID v4 por padrão no PostgreSQL. Preços NUMERIC retornados como strings pelo driver. Timestamps de atualização devem ser explicitamente atualizados pela aplicação. Produtos ocultos e excluídos logicamente não devem aparecer no catálogo. SKU opcional e único por loja. Slugs únicos por loja (inclusive produtos excluídos). A imagem principal é opcional, no máximo uma por produto.

FKs compostas protegem vínculos entre lojas, mas não substituem autorização e filtros por loja. Movimentações referenciam o vínculo do usuário à loja; para preservar histórico, não apagar vínculos que tenham movimentações. Definir política de revogação ao implementar autenticação. Estoque deve começar em zero; entradas e saídas devem ocorrer na mesma transação que cria o histórico, com bloqueio da linha ou atualização atômica. CHECKs não garantem por si sós que todo ajuste de estoque tenha histórico. Não expor hash de senha na API.

Migrações: gerar com pnpm db:generate, revisar SQL, aplicar com pnpm db:migrate. Não usar push como substituto das migrações versionadas. Relações de consulta podem ser adicionadas depois conforme versão do ORM; FKs reais já estão definidas.

## Relacionamentos

```mermaid
erDiagram
  stores ||--o{ store_members : "store_id"
  users ||--o{ store_members : "user_id"
  stores ||--o| store_settings : "store_id"
  stores ||--o{ store_banners : "store_id"
  stores ||--o{ categories : "store_id"
  stores ||--o{ products : "store_id"
  stores ||--o{ product_categories : "store_id"
  stores ||--o{ product_variants : "store_id"
  stores ||--o{ product_images : "store_id"
  stores ||--o{ inventory_movements : "store_id"
  products ||--o{ product_categories : "store_id, product_id"
  categories ||--o{ product_categories : "store_id, category_id"
  products ||--o{ product_variants : "store_id, product_id"
  products ||--o{ product_images : "store_id, product_id"
  product_variants ||--o{ inventory_movements : "store_id, variant_id"
  store_members ||--o{ inventory_movements : "store_id, user_id"
```

## Restrições e índices

Tabelas e colunas usam `snake_case`. As propriedades TypeScript dos schemas usam `camelCase`.

- `store_settings` usa `store_id` como PK e FK. `product_categories` usa PK composta por loja, produto e categoria. As demais PKs são UUIDs gerados pelo banco.
- FKs de produtos, categorias e variações usam chaves únicas `(store_id, id)` nos alvos. Movimentações também usam a chave única `(store_id, user_id)` do vínculo do operador. As FKs usam `NO ACTION`.
- O índice de e-mail sobre `lower(email)` mantém unicidade global sem distinção de caixa. O slug de loja é global. Os slugs de categoria e produto são únicos por loja. Tamanhos são únicos por produto e SKUs informados são únicos por loja.
- As posições de banners, categorias e imagens são não negativas. O índice único parcial de imagens mantém no máximo uma principal por produto.
- O tamanho persistido usa `NUMERIC(4,1)` e aceita passos de 0,5 entre 0,5 e 60. Valide a precisão da entrada no futuro DTO antes de gravar para impedir arredondamentos implícitos.
- O estoque inicial padrão é zero. Cada movimento exige saldo anterior e novo não negativos, delta diferente de zero e sinais coerentes com o tipo. `created_at` e `updated_at` usam `TIMESTAMPTZ`.
- A migração `0001_price_integrity_and_movement_index` impede `NaN` nos preços e inclui o índice das movimentações por membro. Os preços usam `NUMERIC(12,2)`. O preço de comparação, quando informado, deve ser pelo menos igual ao preço base.
- Os índices de catálogo cobrem status de produto, ordem de banners e imagens e busca por categoria. O histórico de estoque é indexado por loja, variação e data.
