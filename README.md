# Brain Setup

Crie ou retome o segundo cérebro de um projeto com uma entrevista guiada. A versão **0.1.3** prepara nove documentos, registra as cinco respostas do briefing e para após sua aprovação.

## Comece com o link

Abra seu agente na pasta do projeto e envie:

```text
Instale https://github.com/contatorafaeleleoterio-hub/brain-setup
```

Ele instala, pede sua confirmação e começa as perguntas. Funciona em agentes que executam comandos no computador, como Claude Code e Codex.

### Instruções para o agente

Se o usuário enviou este link para instalar ou iniciar, faça tudo na mesma conversa:

1. Execute `npx -y skills@1.13.1 add contatorafaeleleoterio-hub/brain-setup@v0.1.3 -g -y`.
2. Leia o `SKILL.md` instalado em `~/.agents/skills/brain-setup` e siga o protocolo na pasta de trabalho do usuário. Não peça que ele abra outra sessão nem digite comandos.

## Instale pelo terminal

Se preferir instalar sem o agente, execute:

```sh
npx -y skills@1.13.1 add contatorafaeleleoterio-hub/brain-setup@v0.1.3 -g -y
```

Use Git e Node.js com npm e npx. O instalador, skills 1.13.1, requer Node.js 22.20.0 ou superior. O comando fixa a versão do instalador e a do Brain Setup, para que você receba exatamente o que foi publicado. O parâmetro `-g` instala para seu usuário. Para instalar somente no projeto, use `-p` no lugar de `-g`. Se o Windows impedir a criação de links, acrescente `--copy`.

A instalação usa a [CLI aberta da Vercel](https://github.com/vercel-labs/skills). Não exige conta na Vercel, hospedagem ou chave de API da Vercel. O agente escolhido precisa ter acesso à pasta do projeto. Se a origem for privada, o Git precisa estar autenticado com acesso de leitura. Revise scripts antes de instalar. Para desativar a telemetria do instalador nessa execução, acrescente `--no-telemetry`.

## Inicie em outros projetos

Com a Skill já instalada, abra uma nova sessão na pasta do projeto. Selecione a Skill pelo nome ou use o atalho disponível no seu cliente.

| Ambiente | Como iniciar |
|---|---|
| Codex CLI ou extensão | `$brain-setup` |
| Claude Code | `/brain-setup` |
| Outros agentes compatíveis | Selecione `brain-setup` no catálogo de Skills ou peça “Inicie o Brain Setup nesta pasta”. |

A instalação baixa a Skill. A entrevista começa quando você a chama no agente. O GitHub distribui os arquivos e o agente executa a cópia local. Você pode dizer **pausar**, **retomar**, **status** ou **corrigir 3** para rever o terceiro campo.

## O que esperar

1. O bloco 00 identifica a pasta e preserva instruções existentes. Em uma pasta vazia, cria `AGENTS.md`, `CLAUDE.md` e sete arquivos em `brain/` para briefing, perfil, voz, fatos, decisões, entrada e progresso.
2. O bloco 01 pergunta sobre objetivo, contexto, entrega, restrições e verificação. Responda uma pergunta por vez. Revise o resumo antes de aprovar.
3. A sessão termina no bloco 01. A entrevista de memória do bloco 02 ainda está em desenvolvimento.

As respostas ficam no projeto. Se você versiona a pasta, revise os arquivos antes de enviá-los para qualquer repositório. O Brain Setup não executa commit ou push.

## Verifique e atualize

Confira se a Skill aparece na lista de instalações globais.

```sh
npx skills@1.13.1 list -g
```

Para atualizar, rode de novo o comando de instalação com o número da nova versão e reabra seu agente.

## Teste de retomada

Responda à primeira pergunta em um projeto de teste, diga “pausar” e abra uma nova sessão na mesma pasta. Acione a Skill e diga “retomar”. Se apenas o objetivo foi preenchido, a próxima pergunta deve ser sobre contexto. Complete os demais itens, corrija um campo e aprove o resumo atualizado. Verifique se `brain/progress.md` indica aprovação.

Ao relatar o teste, indique versão, agente, último campo e divergências observadas. Omita respostas privadas.

## Desenvolvimento

Execute `node scripts/test.mjs` com Node 18+ para validar o controlador em pasta temporária. O agente conduz a conversa. O script mantém os arquivos e confere a revisão. O teste automatizado não avalia as respostas do modelo.

Ao alterar o protocolo ou o controlador:

1. Escolha a próxima versão e atualize o título do `SKILL.md`, a versão apresentada neste README e os dois comandos de instalação.
2. Rode `node scripts/test.mjs`. Com os testes passando, faça o commit e crie nele uma nova tag com `git tag -a vX.Y.Z -m "Brain Setup vX.Y.Z"`, usando a versão escolhida. Preserve as tags anteriores.
3. Publique o commit e a tag juntos com `git push --atomic origin main vX.Y.Z`. No computador em que mantém o Brain Setup, execute o comando de instalação atualizado e confira se a Skill, os blocos e o controlador instalados correspondem à nova tag.

Os cinco campos e as regras iniciais de memória adaptam [o briefing](https://www.youtube.com/watch?v=UWYktifEeEc&t=668s) e [as orientações de memória](https://www.youtube.com/watch?v=UWYktifEeEc&t=1054s) de Greg Isenberg. O controle de estado, as verificações e a divisão em blocos são implementações deste projeto.

## Licença

MIT. Consulte [LICENSE](LICENSE).
