# Piloto Jurídico, by Adv Henrique Campos

Base de trabalho white-label para gestão de escritórios de advocacia, preparada a partir do projeto de código aberto **Rito**.

> **Importante:** esta é uma base de teste/piloto. Não coloque dados reais de clientes até concluir a implantação de produção, revisar os termos das integrações externas, configurar HTTPS, backup fora do servidor e um contrato de suporte/LGPD com o escritório.

## O que foi alterado nesta versão

- Nome exibido no painel: **Piloto Jurídico**.
- Assinatura da marca: **by Adv Henrique Campos**.
- Título da aba do navegador atualizado.
- Monograma provisório **PJ** em azul-marinho e dourado.
- Página **Pedágio** e a etapa comunitária “Quem fez o Rito” removidas do painel.
- Correção de bug: compromisso sem modalidade não gera mais erro interno 500.
- `LICENSE` e `CREDITOS.md` preservados.

O nome interno “Rito” ainda aparece em partes do código, comentários, variáveis de ambiente, mensagens e documentação original. Isso foi mantido de propósito nesta primeira base para não fazer uma troca invasiva e arriscada. A marca visível principal já é Piloto Jurídico.

## Licença e créditos

O código-base é distribuído sob a licença MIT. A licença permite usar, copiar, modificar, vender e hospedar o sistema, desde que o aviso de copyright e o texto da licença sejam mantidos nas cópias ou partes substanciais do software.

Não apague:

- `LICENSE`
- `CREDITOS.md`
- avisos de copyright existentes

A licença do código não transfere automaticamente a marca “Rito” nem o logotipo original. Por isso esta versão usa a marca própria **Piloto Jurídico, by Adv Henrique Campos**.

## Rodar localmente para teste

Pré-requisito: Node.js 24.

Na pasta `api`:

```bash
npm ci
cp .env.example .env
```

Edite `api/.env` apenas localmente. Gere segredos próprios, use banco local de teste e nunca envie esse arquivo para o GitHub.

Depois, conforme `INSTALAR.md`, suba o banco local, rode o seed de demonstração e inicie a API. Na pasta `painel`:

```bash
npm ci
npm run dev
```

O seed cria escritórios e usuários fictícios. As senhas de demonstração servem somente para teste local e **nunca** devem ser usadas em produção.

## Publicar no GitHub do Henrique

Este repositório local foi preparado sem push. Quando Henrique criar o repositório vazio no GitHub dele, os comandos serão:

```bash
cd ~/workspace/rito-henrique
git remote add piloto <URL_DO_REPOSITORIO_NOVO>
git branch -M main
git push -u piloto main
```

Antes do primeiro push, confira:

```bash
git status
git log --oneline -5
```

Não envie `api/.env`, banco local, backups, documentos de clientes, sessões de WhatsApp nem qualquer dado real.

Se o repositório for público, qualquer pessoa poderá baixar o código. Para vender implantação, hospedagem, treinamento e suporte, o repositório comercial pode ficar privado, mantendo os créditos e a licença dentro dele.

## Produção: cuidados mínimos

- PostgreSQL real, não apenas o banco local de demonstração.
- HTTPS e domínio próprio.
- Segredos fortes fora do repositório.
- Backup automático criptografado e cópia fora do servidor.
- Teste periódico de restauração.
- Usuários individuais, sem senha compartilhada.
- Revisão dos termos do DataJud/CNJ antes de cobrar por monitoramento.
- WhatsApp oficial da Meta ou gateway confiável para clientes pagantes; conexão por QR não oficial pode sofrer bloqueio.
- Contrato claro sobre suporte, disponibilidade, LGPD, responsabilidade por prazos e limites do sistema.
- Piloto com poucos escritórios conhecidos antes da venda aberta.

## Estrutura principal

- `api/` — API Node.js e regras de negócio.
- `painel/` — painel web React + TypeScript.
- `INSTALAR.md` — instalação detalhada herdada do projeto-base.
- `CREDITOS.md` — créditos do projeto original.
- `LICENSE` — licença MIT.
- `prints/` — capturas da instância fictícia de teste.
- `videos-teste/` — vídeos curtos de demonstração, quando gerados.
- `RELATORIO-TESTE-RITO.pdf` — relatório completo do teste desta base.
