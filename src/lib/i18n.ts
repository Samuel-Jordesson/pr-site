export const locales = ["en", "pt"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = {
  en: "English",
  pt: "Português",
};

export const localeCookieName = "pr_locale";

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

type CommandEntry = { cmd: string; aliases?: string; desc: string };
type CommandGroup = { title: string; commands: CommandEntry[] };

export type Dictionary = {
  nav: {
    home: string;
    docs: string;
    commands: string;
    getStarted: string;
    openMenu: string;
    github: string;
  };
  footer: {
    github: string;
    documentation: string;
    commands: string;
    license: string;
    copyright: string;
  };
  creator: {
    label: string;
    bio: string;
  };
  home: {
    heroTitle: string;
    heroHighlight: string;
    heroDesc: string;
    getStarted: string;
    viewDocs: string;
    builtForDevs: string;
    zeroTrust: string;
    archLabel: string;
    archTitle: string;
    features: { icon: string; title: string; desc: string }[];
    installLabel: string;
    installTitle: string;
    installDesc: string;
    installLinkText: string;
  };
  comecar: {
    label: string;
    title: string;
    intro: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    envTable: { name: string; effect: string }[];
    envHeaderVar: string;
    envHeaderEffect: string;
    step3Title: string;
    step3Desc: string;
    step4Title: string;
    step4Desc: string;
    viewDocs: string;
    viewCommands: string;
  };
  comandos: {
    label: string;
    title: string;
    intro: string;
    colCommand: string;
    colAliases: string;
    colDesc: string;
    groups: CommandGroup[];
  };
  documentacao: {
    label: string;
    title: string;
    file: string;
  };
};

const en: Dictionary = {
  nav: {
    home: "Home",
    docs: "Documentation",
    commands: "Commands",
    getStarted: "Get Started",
    openMenu: "Open menu",
    github: "GitHub",
  },
  footer: {
    github: "GitHub",
    documentation: "Documentation",
    commands: "Commands",
    license: "MIT License",
    copyright: "© 2026 PR System. Distributed under the MIT License.",
  },
  creator: {
    label: "The Creator",
    bio: "PR System was designed and built to simplify the workflow of developers who need agility deploying locally and managing background processes. Focused on performance and security, the project keeps evolving with support from the open source community.",
  },
  home: {
    heroTitle: "Run Any Project in the",
    heroHighlight: "Background",
    heroDesc:
      "Turn your local projects into servers with automatic HTTPS, port management, and Cloudflare integration. A developer-first tool for seamless deployments — pure Node, zero dependencies.",
    getStarted: "Get Started",
    viewDocs: "View Documentation",
    builtForDevs: "Built for Devs",
    zeroTrust: "Zero-Trust Ready",
    archLabel: "Architecture",
    archTitle: "Streamlined Workflow for Modern Ops",
    features: [
      {
        icon: "terminal",
        title: "Background terminal",
        desc: "Run any command as a detached process, with logs, automatic restart with backoff, and supervision of the whole process tree.",
      },
      {
        icon: "dns",
        title: "Domain mapping",
        desc: "Connect your projects to real domains with one command. The reverse proxy and the HTTPS certificate via Let's Encrypt are handled automatically.",
      },
      {
        icon: "hub",
        title: "Cloudflare Tunnel",
        desc: "Publish projects securely without a public IP or open ports — using a Cloudflare tunnel, straight from pr itself.",
      },
    ],
    installLabel: "Installation",
    installTitle: "One line, on the server",
    installDesc: "Requires Node 20+ and runs on Linux. Zero dependencies. See the full",
    installLinkText: "getting started guide",
  },
  comecar: {
    label: "Get Started",
    title: "Install PR System",
    intro:
      "One command on your server and you're done — no dependencies, no extra setup. Just Linux and Node 20+.",
    step1Title: "1. One line, on the server",
    step1Desc:
      "The installer downloads the code to /usr/local/lib/pr-register and creates the command at /usr/local/bin/pr. Running it again updates to the latest version. Without sudo and without write access to /usr/local, it falls back to ~/.local automatically and warns if that folder isn't in your PATH.",
    step2Title: "2. Installer options",
    envHeaderVar: "Variable",
    envHeaderEffect: "Effect",
    envTable: [
      { name: "PR_NODE=1", effect: "installs Node via nvm, if it's missing" },
      {
        name: "PR_SETCAP=1",
        effect: "grants ports 80/443 to node right away (skips the setcap step later)",
      },
      {
        name: "PR_PREFIX=/path",
        effect: "installs to a different prefix (default: /usr/local with sudo, ~/.local without)",
      },
      {
        name: "PR_REF=v0.1.0",
        effect: "installs a specific tag, branch, or commit instead of main",
      },
    ],
    step3Title: "3. Run your first project",
    step3Desc:
      "Works with any command, not just npm: pr python3 -m http.server 3000, pr go run ./cmd/api. Then just check with pr list.",
    step4Title: "4. Publish on a domain (optional)",
    step4Desc:
      "Pick the project, enter the domain, paste the DNS records shown by your registrar, and you're set — the proxy comes up on its own and the HTTPS certificate is issued as soon as DNS propagates.",
    viewDocs: "View full documentation",
    viewCommands: "View all commands",
  },
  comandos: {
    label: "Reference",
    title: "Commands",
    intro:
      "The target can be the name, the numeric id, or a unique prefix: pr stop 0, pr logs my. The full reference is also built into the program: pr help.",
    colCommand: "Command",
    colAliases: "Aliases",
    colDesc: "What it does",
    groups: [
      {
        title: "General",
        commands: [
          { cmd: "pr", aliases: "menu", desc: "opens the interactive menu" },
          { cmd: "pr <command...>", desc: "runs the command in the current folder, in the background" },
          { cmd: 'pr start "<cmd>" -n <name> [--cwd <folder>]', desc: "same, with a chosen name and/or folder" },
          { cmd: "pr help", aliases: "--help, -h", desc: "command reference" },
          { cmd: "pr --version", desc: "installed version" },
        ],
      },
      {
        title: "Processes",
        commands: [
          { cmd: "pr list", aliases: "ls, status", desc: "processes, port, uptime, memory, restarts" },
          { cmd: "pr info <target>", aliases: "show", desc: "details of a process, including the log path" },
          { cmd: "pr logs <target> [-f] [-n N]", aliases: "log", desc: "process log" },
          { cmd: "pr restart <target|all>", desc: "stops and starts again" },
          { cmd: "pr stop <target|all>", aliases: "kill", desc: "stops, keeps it in the list" },
          { cmd: "pr delete <target|all>", aliases: "rm", desc: "stops, removes from the list and deletes logs" },
          { cmd: "pr clean", desc: "removes everything already stopped from the list" },
        ],
      },
      {
        title: "Custom domain",
        commands: [
          { cmd: "pr register", aliases: "domains (list only)", desc: "links a domain to a project" },
          { cmd: "pr unregister <domain>", aliases: "unlink", desc: "unlinks the domain, deletes the certificate" },
          { cmd: "pr proxy status|start|stop|logs", desc: "controls the reverse proxy" },
        ],
      },
      {
        title: "Cloudflare",
        commands: [
          { cmd: "pr cloudflare", aliases: "cf", desc: "publishes via Cloudflare tunnel" },
          { cmd: "pr cloudflare list", desc: "tunnels created, with id, project and port" },
          { cmd: "pr cloudflare kill <id>", aliases: "rm, delete, unlink", desc: "unlinks the domain from the project" },
          { cmd: "pr cloudflare sync", desc: "re-adjusts tunnels to the current ports" },
          { cmd: "pr cloudflare login", desc: "sets the account credential" },
          { cmd: "pr cloudflare logout", desc: "deletes the stored credential" },
        ],
      },
    ],
  },
  documentacao: {
    label: "Reference",
    title: "Documentation",
    file: "DOCUMENTACAO.en.md",
  },
};

const pt: Dictionary = {
  nav: {
    home: "Início",
    docs: "Documentação",
    commands: "Comandos",
    getStarted: "Começar",
    openMenu: "Abrir menu",
    github: "GitHub",
  },
  footer: {
    github: "GitHub",
    documentation: "Documentação",
    commands: "Comandos",
    license: "Licença MIT",
    copyright: "© 2026 PR System. Distribuído sob a licença MIT.",
  },
  creator: {
    label: "O Criador",
    bio: "PR System foi idealizado e desenvolvido para simplificar o fluxo de trabalho de desenvolvedores que precisam de agilidade no deploy local e gerenciamento de processos em segundo plano. Com foco em performance e segurança, o projeto continua evoluindo com o apoio da comunidade open source.",
  },
  home: {
    heroTitle: "Rode qualquer projeto em",
    heroHighlight: "segundo plano",
    heroDesc:
      "Transforme seus projetos locais em servidores com HTTPS automático, gerenciamento de portas e integração com Cloudflare. Uma ferramenta feita para desenvolvedores, em Node puro e sem dependências.",
    getStarted: "Começar",
    viewDocs: "Ver documentação",
    builtForDevs: "Feito para devs",
    zeroTrust: "Zero dependências",
    archLabel: "Arquitetura",
    archTitle: "Fluxo de trabalho simplificado para operações modernas",
    features: [
      {
        icon: "terminal",
        title: "Terminal em segundo plano",
        desc: "Execute qualquer comando como processo destacado, com logs, restart automático com backoff e supervisão da árvore de processos inteira.",
      },
      {
        icon: "dns",
        title: "Domínio próprio",
        desc: "Conecte seus projetos a domínios reais com um comando. O proxy reverso e o certificado HTTPS via Let's Encrypt saem automáticos.",
      },
      {
        icon: "hub",
        title: "Túnel Cloudflare",
        desc: "Publique projetos com segurança sem precisar de IP público nem abrir portas — usando o túnel da Cloudflare, direto do próprio pr.",
      },
    ],
    installLabel: "Instalação",
    installTitle: "Uma linha, no servidor",
    installDesc: "Precisa de Node 20+ e roda em Linux. Sem dependências. Veja o",
    installLinkText: "guia completo de instalação",
  },
  comecar: {
    label: "Começar",
    title: "Instale o PR System",
    intro:
      "Um comando no seu servidor e pronto — sem dependências, sem configuração extra. Precisa apenas de Linux e Node 20+.",
    step1Title: "1. Uma linha, no servidor",
    step1Desc:
      "O instalador baixa o código para /usr/local/lib/pr-register e cria o comando em /usr/local/bin/pr. Rodar de novo atualiza para a versão mais recente. Sem sudo e sem escrita em /usr/local, ele cai para ~/.local sozinho e avisa se essa pasta não estiver no PATH.",
    step2Title: "2. Opções do instalador",
    envHeaderVar: "Variável",
    envHeaderEffect: "Efeito",
    envTable: [
      { name: "PR_NODE=1", effect: "instala o Node via nvm, se estiver faltando" },
      {
        name: "PR_SETCAP=1",
        effect: "já libera as portas 80/443 para o node (evita o setcap depois)",
      },
      {
        name: "PR_PREFIX=/caminho",
        effect: "instala em outro prefixo (padrão: /usr/local com sudo, ~/.local sem)",
      },
      {
        name: "PR_REF=v0.1.0",
        effect: "instala uma tag, branch ou commit específico em vez de main",
      },
    ],
    step3Title: "3. Rode seu primeiro projeto",
    step3Desc:
      "Funciona com qualquer comando, não só npm: pr python3 -m http.server 3000, pr go run ./cmd/api. Depois é só conferir com pr list.",
    step4Title: "4. Publique num domínio (opcional)",
    step4Desc:
      "Escolha o projeto, informe o domínio, cole os registros DNS mostrados no seu registrador e pronto — o proxy sobe sozinho e o certificado HTTPS sai assim que o DNS propagar.",
    viewDocs: "Ver documentação completa",
    viewCommands: "Ver todos os comandos",
  },
  comandos: {
    label: "Referência",
    title: "Comandos",
    intro:
      "O alvo pode ser o nome, o id numérico ou um prefixo único: pr stop 0, pr logs meu. A referência completa também está embutida no programa: pr help.",
    colCommand: "Comando",
    colAliases: "Apelidos",
    colDesc: "O que faz",
    groups: [
      {
        title: "Geral",
        commands: [
          { cmd: "pr", aliases: "menu", desc: "abre o menu interativo" },
          { cmd: "pr <comando...>", desc: "roda o comando na pasta atual, em segundo plano" },
          { cmd: 'pr start "<cmd>" -n <nome> [--cwd <pasta>]', desc: "mesmo, com nome e/ou pasta escolhidos" },
          { cmd: "pr help", aliases: "--help, -h", desc: "referência de comandos" },
          { cmd: "pr --version", desc: "versão instalada" },
        ],
      },
      {
        title: "Processos",
        commands: [
          { cmd: "pr list", aliases: "ls, status", desc: "processos, porta, uptime, memória, restarts" },
          { cmd: "pr info <alvo>", aliases: "show", desc: "detalhes de um processo, incluindo caminho do log" },
          { cmd: "pr logs <alvo> [-f] [-n N]", aliases: "log", desc: "log do processo" },
          { cmd: "pr restart <alvo|all>", desc: "para e sobe de novo" },
          { cmd: "pr stop <alvo|all>", aliases: "kill", desc: "para, mantém na lista" },
          { cmd: "pr delete <alvo|all>", aliases: "rm", desc: "para, remove da lista e apaga logs" },
          { cmd: "pr clean", desc: "remove da lista tudo que já está parado" },
        ],
      },
      {
        title: "Domínio próprio",
        commands: [
          { cmd: "pr register", aliases: "domains (só lista)", desc: "liga um domínio a um projeto" },
          { cmd: "pr unregister <domínio>", aliases: "unlink", desc: "desliga o domínio, apaga o certificado" },
          { cmd: "pr proxy status|start|stop|logs", desc: "controla o proxy reverso" },
        ],
      },
      {
        title: "Cloudflare",
        commands: [
          { cmd: "pr cloudflare", aliases: "cf", desc: "publica por túnel da Cloudflare" },
          { cmd: "pr cloudflare list", desc: "túneis criados, com id, projeto e porta" },
          { cmd: "pr cloudflare kill <id>", aliases: "rm, delete, unlink", desc: "desvincula o domínio do projeto" },
          { cmd: "pr cloudflare sync", desc: "reajusta os túneis às portas atuais" },
          { cmd: "pr cloudflare login", desc: "define a credencial da conta" },
          { cmd: "pr cloudflare logout", desc: "apaga a credencial guardada" },
        ],
      },
    ],
  },
  documentacao: {
    label: "Referência",
    title: "Documentação",
    file: "DOCUMENTACAO.md",
  },
};

export const dictionaries: Record<Locale, Dictionary> = { en, pt };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
