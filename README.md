# Brain Setup

Protocolo modular, interativo e agnóstico de ferramentas de IA para construção, configuração e manutenção de um segundo cérebro por projeto, com orquestração de agentes, memória persistente, entrevistas guiadas e evolução incremental.

**Status:** Em desenvolvimento · v0.1.0

Skill para agentes com acesso à pasta do projeto e ao GitHub. A conversa acontece no agente. O repositório distribui o protocolo. As respostas ficam no projeto escolhido. Se a pasta for versionada, revise a privacidade de brain/ antes de qualquer commit.

## Comando para colar no chat do agente

> Execute o Brain Setup de https://github.com/contatorafaeleleoterio-hub/brain-setup nesta pasta de projeto. Leia SKILL.md na branch padrão, carregue os blocos e o script da mesma revisão e execute ou retome até a aprovação do bloco 01. Faça uma pergunta por vez.

Para uma cópia local, substitua a URL pelo caminho absoluto da Skill. Um atalho nativo depende da instalação no agente. O comando acima dispensa essa instalação. Em repositório privado, o agente precisa de leitura autenticada.

## Validação da primeira execução

1. Abra a pasta do projeto no agente. Use uma pasta descartável se preferir ensaiar.
2. Cole o comando. Confira AGENTS.md e brain/ com briefing, me, voice, facts, decisions, inbox e progress em Markdown.
3. Responda ao objetivo e diga “pausar”. Abra uma sessão nova na mesma pasta e repita o comando. Se o estado for pausado, diga “retomar”. Confira se o agente pergunta pelo contexto.
4. Complete entrega, restrições e verificação. Corrija um campo, confira o resumo e aprove. O estado final deve ser aprovado. O bloco 02 ainda não está disponível.

Ao relatar o teste, indique versão, agente, último campo e divergências observadas. Omita respostas privadas.

## Desenvolvimento

Execute `node scripts/test.mjs` com Node 18+ para validar o controlador em pasta temporária. O agente conduz a conversa. O script mantém os arquivos e confere a revisão. O teste automatizado não avalia as respostas do modelo.

Os cinco campos e as regras iniciais de memória adaptam [o briefing](https://www.youtube.com/watch?v=UWYktifEeEc&t=668s) e [as orientações de memória](https://www.youtube.com/watch?v=UWYktifEeEc&t=1054s) de Greg Isenberg. O controle de estado, as verificações e a divisão em blocos são implementações deste projeto.
