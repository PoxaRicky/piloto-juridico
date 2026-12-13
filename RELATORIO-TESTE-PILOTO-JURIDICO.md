# Piloto Jurídico, by Adv Henrique Campos — relatório de teste

**Base testada:** Rito (código aberto, licença MIT), instância local isolada, somente dados fictícios.  
**Marca aplicada:** Piloto Jurídico, by Adv Henrique Campos.  
**Data do teste:** 12 de dezembro de 2026.

## Resumo executivo

O sistema subiu localmente com banco de teste em arquivo (PGlite), API Node.js e painel React. Foi criado o escritório fictício **Adv Henrique Campos — Escritório Teste**, com advogado, estagiário, secretária, clientes pessoa física e jurídica, lead, processo fictício do TJBA, prazo, compromisso, tarefa, honorários, documento, peça, conversa simulada de WhatsApp e site do escritório.

A bateria manual fez **115 chamadas** à API: 84 respostas 200, 17 respostas 201, 5 recusas 400 esperadas, 2 recusas 401 esperadas, 1 recusa 403 esperada, 4 respostas 404 (três de isolamento entre escritórios e uma rota inexistente consultada por engano no roteiro de teste), 1 conflito 409 esperado e 1 erro 500 real antes da correção.

**Suíte automatizada:** **306 testes, 305 passaram, 0 falharam e 1 foi pulado** em cerca de 9 minutos e 46 segundos. O teste pulado foi backup/restauração porque as ferramentas do PostgreSQL (`pg_dump`/`pg_restore`) não estão instaladas nesta máquina de teste.

**Painel:** typecheck TypeScript passou; build de produção Vite passou e gerou `painel/dist` com cerca de 1,6 MB. Houve apenas aviso de chunk JavaScript grande (cerca de 1,1 MB antes da compressão do servidor), ponto de otimização futura, não erro funcional.

## Veredito prático

Dá para usar como base de piloto, com olhos abertos. O produto é amplo e coerente para escritório pequeno/médio: Radar do dia, processos, intimações, prazos, clientes, WhatsApp, agenda, financeiro, equipe, documentos, peças, site, relatórios, jurimetria e auditoria.

Não é “instalar e vender amanhã” sem operação. Antes de cobrar de cliente real, Henrique precisa fechar: hospedagem, backup fora do servidor, HTTPS, contrato/LGPD, suporte, termos do DataJud, canal oficial de WhatsApp e piloto com poucos escritórios conhecidos.

## Como funciona, módulo por módulo

### 1. Login, escritório e usuários

**O que faz:** cria o primeiro escritório e o responsável; depois o cadastro público se fecha e a equipe é cadastrada por dentro. Cada pessoa entra com e-mail e senha próprios.

**Como usar:** abrir o painel, entrar como responsável, ir em **Equipe › Pessoas e acessos**, adicionar advogado, estagiário e secretária, escolher papel/cargo e entregar a senha provisória com troca no primeiro acesso.

**Teste:** login correto funcionou; senha errada foi recusada com 401; sessão sem login foi recusada; escritório fictício e três usuários fictícios foram criados.

### 2. Radar

**O que faz:** tela inicial do dia: prazos, audiências/compromissos, intimações a ler, andamentos novos, atrasos e itens que pedem atenção.

**Como usar:** começar o expediente pelo Radar; clicar no item para abrir o processo, prazo, compromisso ou conversa correspondente; filtrar por responsável/equipe quando houver.

**Teste:** Radar do seed retornou 16 itens; depois de popular o escritório fictício, retornou 2 itens. Funcionou.

### 3. Clientes, contatos e leads

**O que faz:** ficha de cliente pessoa física/jurídica, validação de CPF/CNPJ, contatos, leads, campanhas e exportação LGPD da ficha.

**Como usar:** **Clientes › Novo cliente**, preencher nome/documento/contato, salvar; leads entram em **Contatos/Leads**, são assumidos, respondidos e convertidos em cliente quando fecham.

**Teste:** cliente PF, cliente PJ e lead fictícios criados; CPF inválido recusado com mensagem clara; exportação LGPD funcionou; outro escritório não conseguiu abrir o cliente (404).

### 4. Processos

**O que faz:** cadastro por número CNJ, partes, tribunal, classe/assunto, movimentações, cronograma, sincronização com DataJud quando houver chave e monitoramento ligado, além de caminhos para PJe/MNI conforme configuração.

**Como usar:** **Processos › Novo processo**, informar CNJ e cliente, conferir tribunal/partes, salvar; abrir o processo para ver movimentações, criar prazo a partir de movimentação e acompanhar o cronograma.

**Teste:** processo fictício TJBA com CNJ de ano 2099 criado com monitoramento desligado; detalhe e cronograma abriram; CNJ com dígito verificador errado foi recusado; duplicado retornou 409 com o ID existente. DataJud real não foi testado porque a chave ficou em branco de propósito.

### 5. Intimações

**O que faz:** recebe/organiza intimações do DJEN, mostra situação, permite leitura, certidão e geração de prazo a partir da intimação, conforme o fluxo configurado.

**Como usar:** **Processos › Intimações**, filtrar não lidas, abrir a intimação, conferir processo/partes, marcar leitura e criar o prazo correspondente sem redigitar tudo.

**Teste:** lista e situação responderam; a lista do seed estava vazia. DJEN real não foi acionado nesta instância isolada.

### 6. Prazos / “Pra fazer”

**O que faz:** calcula prazo em dias úteis com calendário forense do tribunal, lista vencimentos, permite cumprir, reabrir, adiar e ver histórico.

**Como usar:** abrir o processo ou **Pra fazer**, criar prazo informando tipo, início/contagem e tribunal; conferir a data calculada antes de salvar; cumprir quando protocolar e registrar no histórico.

**Teste:** cálculo, criação, cumprimento, reabertura e histórico funcionaram; data inválida foi recusada sem erro interno. A lista de tribunais/calendários retornou 91 tribunais.

### 7. Agenda e tarefas

**O que faz:** compromissos, audiências, atendimentos presenciais/online, lembretes ao cliente e tarefas da equipe.

**Como usar:** **Agenda › Novo compromisso**, escolher cliente/tipo/data/modalidade, salvar e confirmar lembrete; tarefas ficam na lista de afazeres e são concluídas pela equipe.

**Teste:** compromisso criado, detalhe aberto, prévia de lembrete e confirmação funcionaram; tarefa criada e concluída. Foi aqui que apareceu o bug corrigido abaixo.

### 8. Peças, petições, legislação e jurisprudência

**O que faz:** editor de peças, modelos, preenchimento com dados do cliente/processo, versões, exportação DOCX, conferência de citações e consulta a legislação/jurisprudência quando a base está instalada.

**Como usar:** **Peças › Nova peça**, escolher modelo/cliente/processo, revisar campos pendentes, salvar versão e exportar; petições acompanham o envio/registro conforme o fluxo do escritório.

**Teste:** 9 modelos listados; peça criada a partir de modelo e aberta. Download da base de legislação e provedores externos de IA não foram acionados.

### 9. Documentos

**O que faz:** documentos pendentes por cliente/processo, solicitação/cobrança, recebimento, upload, download e organização de arquivos privados.

**Como usar:** **Documentos**, criar pendência para o cliente, marcar recebido quando chegar, anexar o arquivo na ficha/processo e baixar quando precisar.

**Teste:** pendência criada e concluída; upload e download funcionaram; base64 inválido foi recusado; outro escritório não conseguiu baixar o documento (404).

### 10. WhatsApp e assistente virtual

**O que faz:** caixa de atendimento por setores/números, fila, notas internas, respostas rápidas, transferência para humano e assistente virtual opcional com regras ou IA.

**Como usar:** **WhatsApp**, escolher conversa/setor, responder ou assumir; configurar números/provedor em **Configurações › WhatsApp**; ligar o assistente só depois de revisar textos, horários e regras de transferência.

**Teste:** somente simulador local. Mensagem fictícia entrou, apareceu na caixa e o assistente simulado respondeu sem IA externa. Nada saiu da máquina. Para cliente pagante, preferir API oficial da Meta ou gateway confiável; QR/Baileys é não oficial e pode bloquear o número.

### 11. Financeiro, honorários, despesas, faturas e horas

**O que faz:** contratos/honorários, recebimentos, despesas, faturas, apontamento de horas, resumo financeiro e relatórios.

**Como usar:** cadastrar honorário no cliente/processo, registrar pagamento quando entrar, lançar despesas e horas; acompanhar vencidos e fluxo em **Financeiro/Relatórios**.

**Teste:** honorário fictício criado, pagamento registrado, resumo e relatórios responderam; valor negativo foi recusado; estagiária foi barrada no resumo financeiro com 403, como esperado.

### 12. Equipe, cargos e permissões

**O que faz:** pessoas, papéis, cargos personalizados e permissão por módulo; a API decide no servidor, não só escondendo menu.

**Como usar:** **Equipe › Pessoas e acessos** para usuários; **Equipe › Cargos** para montar perfis como recepção, estagiário, advogado e financeiro; testar com usuário de cada cargo antes de liberar.

**Teste:** equipe e modelos de cargo listados; estagiário viu só processos selecionados e não acessou financeiro. Isolamento entre escritórios funcionou para cliente, processo e documento.

### 13. Site do escritório, campanhas e leads

**O que faz:** página pública do escritório editável pelo painel, com dados, áreas, contato e captação de leads, pensada para as regras de publicidade da OAB.

**Como usar:** **Configurações › Site**, preencher nome/cidade/áreas/contato, revisar textos sem promessa de resultado, publicar no domínio e acompanhar leads que entrarem.

**Teste:** dados do site foram lidos e nome/cidade salvos no escritório fictício. A landing ainda precisa de revisão de marca/textos antes de virar vitrine comercial do Piloto Jurídico.

### 14. Relatórios e jurimetria

**O que faz:** visão de clientes, prazos, processos, produtividade, financeiro e indicadores como volume, valor da causa, tempo e processos parados.

**Como usar:** **Relatórios** para gestão mensal; **Jurimetria** para enxergar carteira parada, prazos e concentração de clientes/processos.

**Teste:** relatórios e jurimetria responderam com dados do seed e do escritório fictício.

### 15. Auditoria e LGPD

**O que faz:** registra quem fez o quê, permite exportar ficha do cliente e anonimizar quando aplicável, respeitando cargo/permissão.

**Como usar:** **Equipe › Auditoria** para investigar alterações; na ficha do cliente, exportar dados quando o titular pedir; anonimizar só com critério jurídico e registro do motivo.

**Teste:** auditoria respondeu antes e depois das operações; exportação LGPD do cliente fictício funcionou.

### 16. Backup e restauração

**O que faz:** gera arquivo cifrado com banco e documentos e restaura em banco/pasta vazios, conferindo documentos.

**Como usar:** agendar backup diário, copiar para fora do servidor, guardar a chave em cofre separado e testar restauração periodicamente em ambiente separado.

**Teste:** não foi possível validar de ponta a ponta nesta máquina. A tentativa manual parou com a mensagem de que falta o programa `pg_dump`; pelo mesmo motivo, o teste automatizado de backup/restauração foi o único pulado da suíte. Em produção, instalar as ferramentas do PostgreSQL, agendar o backup, copiar para fora do servidor e testar a restauração antes de colocar cliente real.

## Bug encontrado e corrigido

### Compromisso sem modalidade gerava erro 500

**Gravidade:** média. Não vazava dado, mas quebrava o salvamento e mostrava “Erro interno”.

**Reprodução:** criar compromisso enviando `modalidade: null`.

**Causa:** o valor nulo passava para uma coluna obrigatória do banco.

**Correção:** criação sem modalidade agora assume **presencial**; edição tentando apagar modalidade/tipo retorna **400** com mensagem clara. Testes de regressão foram adicionados.

**Verificação manual:** criar com `modalidade: null` retornou 201 e salvou como presencial; editar modalidade/tipo para nulo retornou 400.

**Commit:** `4bb61d2 Corrige erro 500 ao salvar compromisso sem modalidade`.

## Marca aplicada

- Produto: **Piloto Jurídico**.
- Assinatura: **by Adv Henrique Campos**.
- Título da aba: **Piloto Jurídico · by Adv Henrique Campos**.
- Monograma provisório **PJ** azul-marinho/dourado no painel e favicon.
- Barra lateral e tela de entrada mostram produto + assinatura.
- Página **Pedágio** removida do menu, das rotas do painel e do cadastro inicial.
- `LICENSE` e `CREDITOS.md` preservados.

Ainda restam referências internas a “Rito” em código, comentários, variáveis, mensagens e documentação original. A troca completa é invasiva; nesta base, a marca visível principal já é Piloto Jurídico e o restante ficou documentado para uma rodada própria de renomeação.

## Prints e vídeos

Foram gerados 15 prints em `prints/` e 3 vídeos MP4 narrados em `videos-teste/`, sempre com o escritório fictício. A narração é da voz Aria, sem voz clonada, explicando cada tela, com legenda grande queimada no vídeo e destaque palavra por palavra sincronizado com a fala. Os arquivos `.ass` ao lado dos vídeos guardam as legendas para conferência e reuso.

- `01-login-radar-clientes-processos-prazos.mp4` — cerca de 1 minuto e 29 segundos: entrada, Radar, clientes, processos, prazos e intimações.
- `02-agenda-pecas-documentos-financeiro.mp4` — cerca de 59 segundos: agenda, peças, documentos e financeiro.
- `03-whatsapp-equipe-auditoria-configuracoes.mp4` — cerca de 1 minuto e 2 segundos: WhatsApp no simulador, equipe, auditoria e configurações.

Método honesto: as telas foram capturadas da instância local de teste e montadas em vídeo com zoom/pan suave, narração Aria por cena e legenda sincronizada pelos tempos das palavras. Não é gravação contínua do mouse; é uma demonstração guiada a partir das telas reais do teste. O WhatsApp aparece desconectado porque o teste usou somente o simulador local; a conversa fictícia e a resposta da equipe aparecem na tela.

## Hospedagem: onde colocar para vender

### A) No computador/notebook do escritório, ligando junto

**Dá para fazer.** O caminho documentado usa Linux no computador do escritório, PostgreSQL real, API como serviço que sobe com o sistema, Caddy local e **Cloudflare Tunnel** para publicar com HTTPS sem abrir porta no roteador.

Na prática:

1. Instalar em um computador dedicado ou notebook que fique no escritório.
2. Configurar banco, API, painel e `cloudflared` para iniciar automaticamente com a máquina.
3. Criar endereço como `painel.escritorio.com.br` no Cloudflare Tunnel.
4. Na rede local, a equipe também pode acessar pelo endereço interno, se configurado.
5. Fazer backup automático para fora da máquina todos os dias.

**Vantagem:** custo de servidor quase zero e sensação de “meus dados ficam aqui”.

**Riscos:** se desligar, faltar luz/internet, o notebook sair do escritório, o Windows atualizar e reiniciar, o HD quebrar ou alguém fechar o programa, o sistema cai. WhatsApp, site, lembretes e acesso externo param junto. Suporte vira visita/chamada para mexer na máquina do cliente. Para prazo jurídico, isso é frágil.

**Minha leitura:** serve para piloto muito controlado ou escritório que exige local, com nobreak, máquina dedicada, backup externo e contrato deixando claro que desligou = fora do ar. Não é o modelo principal para vender escala.

### B) VPS barata compartilhada entre escritórios

**É o modelo recomendado.** Uma VPS com 4–8 GB de RAM roda a aplicação e o PostgreSQL para vários escritórios pequenos, porque cada escritório fica isolado por Row Level Security no banco. Começar com poucos pilotos e medir CPU/RAM/disco antes de encher a máquina.

Referência de preço consultada em dezembro de 2026: Hostinger VPS KVM 1 (1 vCPU, 4 GB RAM, 50 GB NVMe) aparecia a **R$ 29,99/mês** no contrato promocional de 24 meses, com renovação de **R$ 59,99/mês**; KVM 2 (2 vCPU, 8 GB RAM, 100 GB NVMe) aparecia a **R$ 42,99/mês**, renovação **R$ 77,99/mês**. Preço muda; conferir antes de contratar e orçar pela renovação, não pela promoção.

Conta simples usando renovação do KVM 2: R$ 77,99/mês dividido por 5 escritórios = **R$ 15,60 por escritório/mês** só de servidor; por 10 escritórios = **R$ 7,80**. Ainda entram domínio, backup externo, e-mail/WhatsApp oficial se houver, impostos e, principalmente, o tempo de suporte do Henrique.

**Vantagem:** fica ligado 24h, acesso de qualquer lugar, atualização central, backup central e suporte sem depender do computador do cliente.

**Riscos:** Henrique vira responsável pela operação; precisa monitorar, atualizar, proteger segredos, testar backup e responder quando cair. Um erro afeta todos os escritórios da mesma VPS, então piloto pequeno e rotina de backup são obrigatórios.

### C) Hospedagem gratuita

**Não recomendo para dado real de advocacia.** Planos gratuitos costumam dormir após inatividade, limitar CPU/RAM, pausar banco, expirar PostgreSQL gratuito, não incluir backup ou mudar as regras. Exemplo consultado: serviço web gratuito pode dormir após 15 minutos e o PostgreSQL gratuito pode expirar em 30 dias sem backup. Para demonstração com dado fictício, ótimo. Para prazo, intimação e documento de cliente, é economia que pode sair cara.

## Recomendação de piloto

1. Fechar marca Piloto Jurídico e textos comerciais sem promessa de resultado.
2. Subir uma VPS pequena de piloto, com domínio, HTTPS, backup externo e restauração testada.
3. Confirmar termos do DataJud antes de vender monitoramento como parte do preço.
4. Escolher WhatsApp oficial/gateway confiável; QR só para teste com número secundário.
5. Pilotar com 2–3 escritórios conhecidos, dados reais só depois de contrato/LGPD e treinamento.
6. Cobrar implantação + mensalidade que inclua hospedagem, backup, atualização e suporte com horário definido.
7. Só depois abrir venda para desconhecidos.

## Roteiro curto do vídeo de anúncio — estilo Clean Master

**Formato:** vertical 9:16, 35–45 segundos, personagem da logo PJ puxando as telas, motions rápidos, legenda grande palavra por palavra, narração Aria. Não usar voz clonada sem pedido específico.

**0–3s — gancho:** tela escura, relógio de prazo piscando vermelho; personagem PJ entra puxando o painel e fala: **“Advogado, seu prazo não pode depender da sua memória.”**

**3–8s:** PJ arrasta o Radar para frente; cartões de prazo, intimação e audiência entram com pop. Narração: **“O Piloto Jurídico mostra o dia do escritório numa tela só.”**

**8–15s:** telas de Processos e Intimações deslizam; selo “TJBA” e calendário forense destacam. Narração: **“Processos, intimações e prazos contados com o calendário do tribunal.”**

**15–22s:** PJ puxa WhatsApp e Agenda; conversa fictícia vira compromisso. Narração: **“Cliente chamou no WhatsApp, a equipe atende, agenda e não perde o retorno.”**

**22–29s:** Financeiro entra com gráfico subindo e honorários a receber. Narração: **“Honorários, despesas e recebimentos sem planilha perdida.”**

**29–36s:** PJ fecha as telas como cockpit e aponta para a assinatura. Narração: **“Piloto Jurídico, by Adv Henrique Campos. Seu escritório no piloto certo.”**

**36–42s — CTA:** logo PJ grande, botão de WhatsApp e texto na tela: **“Quer ver funcionando no seu escritório? Chama no WhatsApp.”**

## Limites honestos deste teste

- Projeto jovem, versão inicial; a base é promissora, mas ainda precisa de operação e suporte.
- WhatsApp testado só no simulador local.
- DataJud, DJEN real, PJe/MNI, Meta oficial, IA externa e PostgreSQL de produção não foram acionados nesta instância isolada.
- Banco local PGlite é para teste; produção pede PostgreSQL real.
- Marca PJ é provisória; logo final e revisão completa de textos/landing ainda faltam.
- Nenhum dado real foi usado, nada foi publicado e nenhum push foi feito.
