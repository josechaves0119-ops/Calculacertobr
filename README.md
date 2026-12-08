# CalculaCerto BR

Portal responsivo de calculadoras trabalhistas e financeiras, construído com Astro, React e TypeScript.

## Requisitos
- Node.js 20.3+ (recomendado LTS)
- npm

## Rodar localmente
```bash
npm install
npm run dev
```
Abra o endereço informado pelo Astro (normalmente http://localhost:4321).

## Verificar e gerar build
```bash
npm run check
npm run build
npm run preview
```

## Estrutura
```text
src/
  components/       Componentes React reutilizáveis
  data/             Catálogo de calculadoras
  layouts/          Layout Astro e metadados
  lib/              Formatação e funções de cálculo
  pages/            Rotas estáticas e páginas SEO
  styles/           CSS global
```

## Calculadoras incluídas
1. Salário líquido (estimativa simplificada de INSS e IRRF)
2. Hora extra
3. Décimo terceiro
4. Férias
5. Rescisão (estimativa simplificada)
6. FGTS (depósitos estimados)

## Atenção sobre os cálculos
Esta é uma primeira versão funcional. As regras de folha, IRRF, INSS, rescisão e FGTS podem depender de período, convenção coletiva, dependentes, variáveis e particularidades do contrato. O site sinaliza estimativas e não substitui holerite, contador, RH ou orientação jurídica. Antes de publicar, confira as tabelas oficiais vigentes e faça testes com casos reais anonimizados.

As tabelas de INSS/IRRF nesta versão são parâmetros de demonstração configurados em `src/lib/calculations.ts`, não uma promessa de atualização automática. Atualize-as a cada mudança normativa e registre a data de vigência.

## SEO e publicação
- O domínio configurado em `astro.config.mjs` é ilustrativo. Troque pelo domínio realmente registrado.
- Cada ferramenta tem title, description, canonical e conteúdo textual próprio.
- O sitemap é gerado pelo `@astrojs/sitemap`.
- Configure Google Search Console e Analytics após publicar.
- Adicione política de privacidade, contato e termos revisados antes de solicitar monetização.
- Não coloque anúncios sobre botões, campos ou resultados. Só integre AdSense após aprovação.

## Próximas etapas recomendadas
- Criar testes unitários automatizados para cada regra de cálculo.
- Validar alíquotas e faixas com fontes oficiais a cada exercício.
- Adicionar páginas editoriais revisadas por especialista.
- Implementar consentimento de cookies conforme a legislação aplicável.
