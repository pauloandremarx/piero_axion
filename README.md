# Piero Axiom

## 1. Apresentacao do Projeto

O presente projeto consiste no desenvolvimento de uma aplicacao web para o segmento de moda e luxo, concebida com foco em identidade visual sofisticada, organizacao estrutural e integracao com servicos modernos de autenticacao, persistencia de dados e pagamentos online.

O nome **Piero Axiom** foi definido a partir de uma construcao autoral associada as iniciais do autor, **Paulo Andre**, buscando consolidar uma identidade propria, memoravel e coerente com a proposta estetica do sistema.

## 2. Justificativa da Identidade Visual

O projeto adota como base cromatica as cores:

- branco
- marrom
- preto

Essa escolha foi realizada em funcao do significado visual e simbolico dessas tonalidades no contexto de marcas voltadas ao mercado de luxo. O preto transmite seriedade, autoridade e refinamento. O branco contribui para a percepcao de limpeza, equilibrio e clareza. O marrom, por sua vez, reforca sensacoes de sobriedade, estabilidade e sofisticacao material.

Em conjunto, essas cores sustentam uma linguagem visual formal, discreta e coerente com o posicionamento de uma loja digital orientada a produtos premium.

## 3. Objetivo Geral

Desenvolver uma plataforma frontend para e-commerce de moda com:

- navegacao fluida
- identidade visual consistente
- organizacao modular
- integracao com backend em nuvem
- suporte a autenticacao de usuarios
- gerenciamento de carrinho
- fluxo de pagamento online

## 4. Estrutura Organizacional do Projeto

Uma das decisoes centrais de arquitetura foi a separacao dos componentes e responsabilidades por pastas especificas. Essa abordagem foi adotada com o objetivo de facilitar:

- manutencao do codigo
- localizacao de funcionalidades
- reaproveitamento de componentes
- escalabilidade do sistema
- legibilidade estrutural do projeto

Estrutura principal:

```txt
src/
  components/
    admin/
    globais/
    home/
    lojas/
    produtos/
    vendas/
  data/
  hooks/
  layouts/
  pages/
  routes/
  services/
  stores/
  types/
  utils/
```

Essa divisao segue uma logica de separacao por dominio funcional, permitindo que cada parte da aplicacao seja tratada de forma mais clara e controlada durante a evolucao do sistema.

## 5. Tecnologias Utilizadas

As principais tecnologias empregadas no desenvolvimento foram:

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Zustand
- React TanStack Query
- Supabase
- Stripe

## 6. Gerenciamento de Estado

Para o gerenciamento de estado em memoria da aplicacao, foi utilizada a biblioteca **Zustand**. Sua adocao ocorreu em razao da simplicidade de implementacao, baixo acoplamento e boa adequacao a estados globais compartilhados entre diferentes partes da interface.

Entre os estados controlados com Zustand, destacam-se:

- autenticacao do usuario
- carrinho de compras
- favoritos
- estados globais de interface
- filtros e comportamentos persistidos

## 7. Consumo de Dados e Comunicacao com API

Para o gerenciamento das requisicoes e sincronizacao com fontes externas de dados, foi utilizada a biblioteca **React TanStack Query**. Essa escolha se justifica pela capacidade de melhorar a experiencia de uso e a organizacao tecnica do sistema por meio de:

- controle de cache
- gerenciamento de loading
- revalidacao de dados
- reducao de chamadas desnecessarias
- melhor estruturacao das consultas

## 8. Backend e Persistencia

O backend adotado no projeto foi o **Supabase**, utilizado como infraestrutura principal para:

- autenticacao
- banco de dados
- controle de acesso
- policies de seguranca
- funcoes server-side

O uso do Supabase possibilitou concentrar autenticacao, persistencia e seguranca em uma unica plataforma, simplificando a integracao com o frontend e acelerando o processo de desenvolvimento.

## 9. Sistema de Pagamento

O processamento de pagamentos foi implementado com **Stripe**, em ambiente de testes, permitindo validar o fluxo de checkout sem a utilizacao de dados financeiros reais.

### 9.1 Dados de Cartao Sandbox

Para testes no ambiente sandbox, podem ser utilizados os seguintes dados:

```txt
Numero do cartao: 4242 4242 4242 4242
Validade: qualquer data futura
CVC: qualquer 3 digitos
Nome: qualquer nome
CEP: qualquer CEP valido
```

Cartoes adicionais para validacao de cenarios:

```txt
Pagamento recusado: 4000 0000 0000 0002
Exige autenticacao: 4000 0025 0000 3155
```

## 10. Execucao do Projeto

### 10.1 Ambiente local

```bash
npm install
npm run dev
```

### 10.2 Build de producao

```bash
npm run build
```

### 10.3 Execucao com PM2

```bash
npm run start
pm2 start ecosystem.config.cjs
```

Arquivo de configuracao:

- [ecosystem.config.cjs](./ecosystem.config.cjs)

## 11. Variaveis de Ambiente

O projeto utiliza variaveis de ambiente para integracao com servicos externos:

```env
VITE_API_URL=http://localhost:4000/api
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_exemplo
VITE_JWT_STORAGE_KEY=piero-axiom-token
```

## 12. Consideracoes Finais

Este projeto foi estruturado com a preocupacao de unir apresentacao visual, organizacao de codigo e viabilidade tecnica. A escolha do nome, das cores e da composicao visual busca sustentar uma proposta de marca ligada a sobriedade e ao luxo. Do ponto de vista tecnico, a combinacao entre React, Zustand, TanStack Query, Supabase e Stripe permite uma base consistente para manutencao, expansao e amadurecimento futuro da aplicacao.
