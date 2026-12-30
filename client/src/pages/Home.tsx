import { useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  Check,
  Download,
  Laptop,
  Loader2,
  Lock,
  Play,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import {
  DesktopAppFrame,
  ModulePanelCard,
  type PreviewModuleId,
} from "@/components/EducaDesktopShowcase";

type ModuleItem = {
  id: PreviewModuleId;
  number: string;
  shortName: string;
  category: string;
  title: string;
  summary: string;
  highlights: string[];
};

const MODULES: ModuleItem[] = [
  {
    id: "planejamento",
    number: "01",
    shortName: "Planejamento & Revisa",
    category: "PLANEJAMENTO DE AULAS",
    title: "Planeje semanas de aula alinhadas às habilidades reais da turma",
    summary:
      "O painel lê disciplina, série, bimestre e eixo direto da tela do SIAP. Informe a quantidade de aulas, envie um tema ou ative o catálogo oficial do Revisa Goiás e aplique cada aula sem retrabalho.",
    highlights: [
      "Seleciona habilidades DC-GOEM, Matriz SAEB, conteúdos, metodologia e avaliação",
      "Integração com o catálogo oficial do Revisa Goiás por sequência, atividade ou página",
      "Reaproveitamento de lotes salvos e replicação rápida entre turmas da mesma série",
    ],
  },
  {
    id: "avaliacoes",
    number: "02",
    shortName: "Correção de Avaliações",
    category: "LANÇAMENTO DE NOTAS",
    title: "Do gabarito e folhas numeradas para uma prévia auditável",
    summary:
      "Envie o gabarito e até 60 folhas numeradas dos estudantes. O Educa-IA sinaliza rasuras, números ilegíveis ou respostas em branco para revisão antes de preencher a grade.",
    highlights: [
      "Leitura em lote de até 60 folhas de resposta por envio",
      "Prévia individual por estudante com alertas claros para conferência docente",
      "Preenche a grade somente após sua revisão — nunca salva sem sua confirmação",
    ],
  },
  {
    id: "frequencia",
    number: "03",
    shortName: "Frequência Automática",
    category: "DIÁRIO DE FREQUÊNCIA",
    title: "Execute os meses letivos no diário sem clicar dia por dia",
    summary:
      "Escolha exatamente os meses que deseja processar. O Educa-IA percorre o calendário, valida o carregamento do portal e mostra o progresso em tempo real.",
    highlights: [
      "Seleção livre dos meses que devem ser executados em lote",
      "Retomada automática se a página do SIAP recarregar no meio da rotina",
      "Controle total com botão de parada imediata a qualquer momento",
    ],
  },
  {
    id: "conteudo",
    number: "04",
    shortName: "Conteúdo Programático",
    category: "REGISTRO DE CONTEÚDO",
    title: "Lançamento organizado por mês e material didático utilizado",
    summary:
      "Selecione os meses e marque os materiais de apoio usados nas aulas. O módulo detecta múltiplas aulas no mesmo dia e lida com oscilações do portal.",
    highlights: [
      "Marcação direta dos materiais de apoio pelo painel do Educa-IA",
      "Detecção automática de múltiplas aulas na mesma data",
      "Histórico de execução claro para acompanhar o que já foi registrado",
    ],
  },
  {
    id: "pei",
    number: "05",
    shortName: "Assistente PEI",
    category: "EDUCAÇÃO INCLUSIVA",
    title: "Estruture o PEI a partir do contexto real de cada estudante",
    summary:
      "A partir das potencialidades, necessidades e disciplina preenchidas no SIAP, o Assistente PEI gera expectativas, conteúdos, estratégias e procedimentos adaptados.",
    highlights: [
      "Lê automaticamente turma, bimestre, disciplina e necessidade registrada",
      "Campo opcional para orientações pedagógicas específicas do professor",
      "Preenche os quatro campos do PEI em um clique para sua revisão final",
    ],
  },
  {
    id: "ranking",
    number: "06",
    shortName: "Ranking por Blocos",
    category: "CONSOLIDAÇÃO BIMESTRAL",
    title: "Relatório consolidado e PDF pronto para coordenação",
    summary:
      "Capture os relatórios das disciplinas avaliadas no bloco, consolide a soma de acertos por estudante e gere um PDF formatado com classificação e pódio.",
    highlights: [
      "Consolidação fiel baseada exclusivamente nos relatórios oficiais do SIAP",
      "Separação por modalidade de avaliação sem misturar critérios",
      "PDF pronto para impressão, entrega à coordenação ou conselho de classe",
    ],
  },
];

const FAQS = [
  {
    q: "O Educa-IA precisa de extensão no Google Chrome?",
    a: "Não. O Educa-IA é um aplicativo desktop próprio para Windows. Você instala uma única vez, abre pelo atalho na Área de Trabalho e acessa o SIAP diretamente por dentro do programa, sem depender de extensões no navegador.",
  },
  {
    q: "Como funciona a validade do plano semestral?",
    a: "É pagamento único por semestre-calendário, sem assinatura recorrente nem cobrança surpresa: compras confirmadas de janeiro a junho valem até 30/06; compras confirmadas de julho a dezembro valem até 31/12.",
  },
  {
    q: "Meu login do SIAP fica salvo quando fecho o programa?",
    a: "Sim. A sessão do SIAP é mantida no próprio aplicativo com criptografia nativa do Windows (DPAPI), e suas credenciais opcionais podem ser preenchidas automaticamente caso a sessão do portal expire.",
  },
  {
    q: "A licença pode ser compartilhada entre vários professores?",
    a: "Não. Cada licença é individual e vinculada ao professor titular no SIAP e ao computador autorizado, garantindo segurança da conta e estabilidade da plataforma.",
  },
  {
    q: "O Educa-IA salva notas ou planejamentos sem minha conferência?",
    a: "Não. Você continua no controle em todas as etapas. Na correção de avaliações, a prévia mostra cada estudante e destaca qualquer rasura ou número ilegível antes de preencher a grade — e não salva o formulário do SIAP automaticamente.",
  },
];

function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#070d19]/92 backdrop-blur-md">
      <div className="container flex min-h-16 items-center justify-between gap-4 py-2">
        <a
          href="#"
          className="flex items-center gap-2.5 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400"
        >
          <img
            src="/images/educaia-logo.png"
            alt="Educa-IA"
            width={34}
            height={34}
            className="h-8.5 w-8.5 rounded-lg ring-1 ring-cyan-400/30"
          />
          <span className="font-display text-lg font-bold tracking-tight">
            Educa<span className="text-emerald-400">-IA</span>
          </span>
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          <a href="#modulos" className="transition-colors hover:text-white">
            Módulos
          </a>
          <a href="#por-que-desktop" className="transition-colors hover:text-white">
            Por que Desktop
          </a>
          <a href="#correcao-avaliacoes" className="transition-colors hover:text-white">
            Avaliações
          </a>
          <a href="#tutoriais" className="transition-colors hover:text-white">
            Tutoriais
          </a>
          <a href="#preco" className="transition-colors hover:text-white">
            Plano
          </a>
          <a href="#faq" className="transition-colors hover:text-white">
            Dúvidas
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <a href="/baixar">
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 rounded-lg border-emerald-400/45 bg-emerald-400/10 px-3.5 font-semibold text-emerald-200 hover:border-emerald-300 hover:bg-emerald-400/20 hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Baixar Windows</span>
              <span className="sm:hidden">Baixar</span>
            </Button>
          </a>
          <Link href="/checkout">
            <Button
              size="sm"
              className="rounded-lg bg-emerald-400 px-4 font-bold text-[#05131b] hover:bg-emerald-300"
            >
              Assinar acesso
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  const [heroModule, setHeroModule] = useState<PreviewModuleId>("planejamento");

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#070d19] text-white">
      <img
        src="/images/hero-classroom.jpg"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070d19]/92 via-[#070d19]/70 to-[#070d19]/42"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070d19]/55 via-transparent to-[#070d19]/85"
      />

      <div className="container relative z-10 py-14 md:py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-[#070d19]/75 px-3 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-sm">
              <Laptop className="h-3.5 w-3.5" />
              Software Desktop Windows &amp; Mac · SIAP Goiás
            </div>

            <h1
              className="font-display mt-5 font-bold tracking-[-0.03em] text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.55)]"
              style={{
                fontSize: "clamp(2.15rem, 1.4rem + 2.3vw, 3.35rem)",
                lineHeight: 1.07,
              }}
            >
              Todas as rotinas do SIAP em um só programa no seu PC.
            </h1>

            <p className="mt-5 max-w-[50ch] text-base leading-relaxed text-slate-200">
              Instale o <strong className="font-semibold text-white">Educa-IA</strong> no Windows,
              entre no SIAP por dentro do aplicativo e resolva planejamento com IA, Revisa Goiás,
              frequência, conteúdo, PEI, correção de avaliações e ranking — sem extensões no Chrome.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/checkout">
                <Button
                  size="lg"
                  className="h-auto rounded-xl bg-emerald-400 px-6 py-3.5 text-sm font-extrabold text-[#05131b] shadow-lg shadow-emerald-950/40 hover:bg-emerald-300"
                >
                  Assinar acesso
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </Link>
              <a href="/baixar">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-auto gap-2 rounded-xl border-emerald-400/60 bg-[#071324]/85 px-5 py-3.5 text-sm font-bold text-white shadow-lg backdrop-blur-md hover:border-emerald-300 hover:bg-emerald-400/20 hover:text-white"
                >
                  <Download className="h-4 w-4 text-emerald-300" />
                  Baixar para Windows (.exe)
                </Button>
              </a>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <a
                href="/baixar-mac"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/8 px-3 py-1.5 text-xs font-semibold text-slate-100 backdrop-blur-sm transition-colors hover:border-emerald-300/60 hover:bg-emerald-400/15 hover:text-white"
              >
                <Download className="h-3.5 w-3.5 text-emerald-300" />
                Mac M1–M4 (.zip)
              </a>
              <a
                href="/baixar-mac-intel"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-sm transition-colors hover:border-emerald-300/50 hover:bg-emerald-400/15 hover:text-white"
              >
                <Download className="h-3.5 w-3.5 text-slate-300" />
                Mac Intel (.zip)
              </a>
              <a
                href="#modulos"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 transition-colors hover:text-emerald-300"
              >
                Ver os 6 módulos
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-7 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-xs text-slate-200">
              <div>
                <span className="font-display block text-xl font-bold text-white">06</span>
                Módulos integrados
              </div>
              <div>
                <span className="font-display block text-xl font-bold text-white">0</span>
                Extensões no Chrome
              </div>
              <div>
                <span className="font-display block text-xl font-bold text-white">1x</span>
                Sem mensalidade
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <DesktopAppFrame
              activeModule={heroModule}
              onSelectModule={setHeroModule}
            />
            <p className="mt-3 text-center text-xs font-medium text-slate-200/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
              Clique nas abas abaixo da janela acima para pré-visualizar os 6 módulos dentro do Educa-IA Desktop.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function WhyDesktopSection() {
  const before = [
    "Dependia de extensão no Chrome que quebrava a cada atualização do navegador",
    "Deslogava do SIAP ou perdia configurações ao trocar de perfil ou limpar cache",
    "Horas copiando habilidades, Matriz SAEB, Revisa e metodologias aula por aula",
    "Transcrever 30 a 60 gabaritos manualmente correndo risco de erro de digitação",
  ];

  const after = [
    "Programa próprio instalado no Windows com atalho na Área de Trabalho e Bandeja",
    "Sessão do SIAP preservada localmente com criptografia nativa do Windows (DPAPI)",
    "Planejamento, Revisa, Frequência, Conteúdo, PEI e Ranking prontos em cada tela",
    "Correção em lote com prévia auditável destacando rasuras antes de lançar notas",
  ];

  return (
    <section id="por-que-desktop" className="scroll-mt-16 border-b border-border bg-[#f4f7fb] py-16 md:py-20">
      <div className="container">
        <div className="max-w-2xl">
          <p className="font-code text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Software próprio para o professor
          </p>
          <h2
            className="font-display mt-2 font-bold tracking-[-0.025em] text-foreground"
            style={{ fontSize: "clamp(1.7rem, 1.3rem + 1.3vw, 2.35rem)", lineHeight: 1.15 }}
          >
            Feito para funcionar todos os dias, sem dor de cabeça com navegador.
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-white p-7">
            <p className="font-code text-xs font-semibold uppercase tracking-wider text-slate-400">
              Rotina antiga
            </p>
            <h3 className="font-display mt-1 text-xl font-bold text-slate-700">
              Trabalho manual e extensões frágeis
            </h3>
            <ul className="mt-5 space-y-3.5">
              {before.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-600">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                    <X className="h-3.5 w-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#0b1221] bg-[#0b1221] p-7 text-white shadow-lg">
            <p className="font-code text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Com o Educa-IA Desktop
            </p>
            <h3 className="font-display mt-1 text-xl font-bold text-white">
              Ambiente dedicado e estável no Windows
            </h3>
            <ul className="mt-5 space-y-3.5">
              {after.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-200">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-400">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function ModuleExplorer() {
  const [selectedId, setSelectedId] = useState<PreviewModuleId>("planejamento");
  const active = MODULES.find((m) => m.id === selectedId) ?? MODULES[0];

  return (
    <section id="modulos" className="scroll-mt-16 border-b border-border bg-white py-16 md:py-24">
      <div className="container">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-code text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Módulos integrados
            </p>
            <h2
              className="font-display mt-2 font-bold tracking-[-0.025em] text-foreground"
              style={{ fontSize: "clamp(1.75rem, 1.3rem + 1.4vw, 2.5rem)", lineHeight: 1.14 }}
            >
              Conheça cada ferramenta do Educa-IA por dentro.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">
            Cada módulo aparece automaticamente na tela correspondente do SIAP — com interface limpa e responsiva.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
          <div
            role="tablist"
            aria-label="Módulos do Educa-IA"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1"
          >
            {MODULES.map((mod) => {
              const isSelected = mod.id === active.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(mod.id)}
                  className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 text-left transition-all ${
                    isSelected
                      ? "border-[#0b1221] bg-[#0b1221] text-white shadow-md"
                      : "border-border bg-[#f8fafc] text-foreground hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  <span
                    className={`font-code mt-0.5 text-xs font-bold ${
                      isSelected ? "text-emerald-400" : "text-slate-400"
                    }`}
                  >
                    {mod.number}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold leading-snug">{mod.shortName}</span>
                    <span
                      className={`mt-0.5 hidden text-[11px] lg:block ${
                        isSelected ? "text-slate-300" : "text-muted-foreground"
                      }`}
                    >
                      {mod.category}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            className="overflow-hidden rounded-2xl border border-border bg-[#f8fafc] lg:col-span-8"
          >
            <div className="grid items-center gap-6 p-6 sm:p-8 md:grid-cols-12">
              <div className="md:col-span-6">
                <p className="font-code text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                  {active.number} · {active.category}
                </p>
                <h3 className="font-display mt-2.5 text-2xl font-bold leading-snug text-foreground">
                  {active.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {active.summary}
                </p>
                <ul className="mt-5 space-y-2.5 border-t border-border pt-5">
                  {active.highlights.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  <Link href="/checkout">
                    <Button className="rounded-lg bg-[#0b1221] px-5 font-semibold text-white hover:bg-[#162238]">
                      Liberar todos os módulos
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="md:col-span-6">
                <ModulePanelCard moduleId={active.id} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function GradeCorrectionSpotlight() {
  const stages = [
    {
      title: "Envie o gabarito oficial",
      desc: "Envie a foto do gabarito da avaliação para que o sistema mapeie as alternativas corretas.",
    },
    {
      title: "Envie as folhas numeradas (até 60)",
      desc: "Envie as folhas dos alunos com o número preenchido no campo Nº — o módulo organiza cada estudante automaticamente.",
    },
    {
      title: "Revise a prévia antes de lançar",
      desc: "Qualquer rasura, marcação dupla ou número ilegível aparece sinalizado para você conferir.",
    },
    {
      title: "Preenchimento sob seu comando",
      desc: "Após revisar, clique em preencher grade. O Educa-IA marca acertos e presenças, mas não salva o formulário do SIAP automaticamente.",
    },
  ];

  return (
    <section id="correcao-avaliacoes" className="scroll-mt-16 border-b border-border bg-[#f4f7fb] py-16 md:py-24">
      <div className="container">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-code text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Correção de avaliações com prévia segura
            </p>
            <h2
              className="font-display mt-2 font-bold tracking-[-0.025em] text-foreground"
              style={{ fontSize: "clamp(1.75rem, 1.3rem + 1.4vw, 2.5rem)", lineHeight: 1.14 }}
            >
              Corrija a turma inteira sem abrir mão da conferência.
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              Menos tempo digitando cartão-resposta, com total controle pedagógico antes de salvar no SIAP.
            </p>

            <ol className="mt-8 space-y-5">
              {stages.map((stage, idx) => (
                <li key={stage.title} className="flex items-start gap-4">
                  <span className="font-code mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0b1221] text-xs font-bold text-emerald-400">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">{stage.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{stage.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-6">
            <div className="mx-auto max-w-md">
              <ModulePanelCard moduleId="avaliacoes" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SecurityAndWorkflowBand() {
  const pillars = [
    {
      icon: Laptop,
      title: "Instalação simples no Windows",
      desc: "Baixe o instalador, clique em avançar e pronto: atalho automático na Área de Trabalho e ícone na Bandeja do Windows.",
    },
    {
      icon: Lock,
      title: "Licença individual protegida",
      desc: "Vinculada ao titular no SIAP e ao computador autorizado, mantendo o desempenho da plataforma estável para todos os assinantes.",
    },
    {
      icon: RefreshCw,
      title: "Sessão salva e rotina contínua",
      desc: "Cookies do SIAP mantidos com criptografia do Windows (DPAPI) para você não perder tempo refazendo login a cada abertura.",
    },
  ];

  return (
    <section className="bg-[#070d19] py-16 text-white md:py-20">
      <div className="container">
        <div className="grid gap-8 md:grid-cols-3">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Tutorials() {
  const { data: tutorials, isLoading } = trpc.commerce.tutorials.useQuery();

  if (!isLoading && (!tutorials || tutorials.length === 0)) return null;

  return (
    <section id="tutoriais" className="scroll-mt-16 border-b border-border bg-white py-16 md:py-24">
      <div className="container">
        <div className="max-w-2xl">
          <p className="font-code text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Demonstrações em vídeo
          </p>
          <h2
            className="font-display mt-2 font-bold tracking-[-0.025em] text-foreground"
            style={{ fontSize: "clamp(1.75rem, 1.3rem + 1.4vw, 2.5rem)", lineHeight: 1.14 }}
          >
            Assista na prática antes de assinar.
          </h2>
        </div>

        {isLoading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="rounded-xl border border-border bg-white p-4">
                <div className="aspect-video animate-pulse rounded-lg bg-muted" />
                <div className="mt-4 h-5 w-3/4 animate-pulse rounded bg-muted" />
                <div className="mt-2 h-4 w-full animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tutorials?.map((tutorial) => (
              <article
                key={tutorial.id}
                className="overflow-hidden rounded-xl border border-border bg-white shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-video bg-[#070d19]">
                  <iframe
                    className="absolute inset-0 h-full w-full"
                    src={`https://www.youtube-nocookie.com/embed/${tutorial.youtubeVideoId}`}
                    title={tutorial.title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-base font-bold leading-snug text-foreground">
                    {tutorial.title}
                  </h3>
                  {tutorial.description && (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {tutorial.description}
                    </p>
                  )}
                  <a
                    href={tutorial.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Abrir no YouTube
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Pricing() {
  const { data, isLoading } = trpc.commerce.productInfo.useQuery();
  const semesterCents = data?.priceCents ?? 15990;
  const annualEnabled = data ? Number(data.annualEnabled ?? 1) === 1 : true;
  const annualCents = data?.annualPriceCents ?? 24990;
  const semesterPrice = (semesterCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 });
  const annualPrice = (annualCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 });
  const savingsCents = semesterCents * 2 - annualCents;
  const savingsText =
    savingsCents > 0
      ? `Economize R$ ${(savingsCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`
      : "12 meses de acesso";

  const included = [
    "Aplicativo desktop Educa-IA para Windows",
    "Planejamento com IA + catálogo Revisa Goiás",
    "Frequência automática por lote de meses",
    "Conteúdo programático e materiais de apoio",
    "Assistente PEI com preenchimento guiado",
    "Correção de avaliações com prévia auditável",
    "Ranking por Blocos com exportação em PDF",
    "Suporte direto pela equipe Educa-IA",
  ];

  return (
    <section id="preco" className="scroll-mt-16 border-b border-border bg-[#f4f7fb] py-16 md:py-24">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-code text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Investimento transparente
          </p>
          <h2
            className="font-display mt-2 font-bold tracking-[-0.025em] text-foreground"
            style={{ fontSize: "clamp(1.75rem, 1.3rem + 1.4vw, 2.5rem)", lineHeight: 1.14 }}
          >
            Escolha o plano ideal para o seu ano letivo.
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            Pagamento único via Pix ou cartão de crédito, sem mensalidade recorrente e com liberação imediata no e-mail.
          </p>
        </div>

        <div className={`mx-auto mt-10 grid gap-6 ${annualEnabled ? "max-w-4xl md:grid-cols-2" : "max-w-md"}`}>
          {/* Plano Semestral */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
            <div className="border-b border-border bg-slate-50 px-7 py-6">
              <p className="font-code text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                Educa-IA · Plano semestral
              </p>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                  {isLoading ? <Loader2 className="h-9 w-9 animate-spin" /> : `R$ ${semesterPrice}`}
                </span>
                <span className="text-sm text-muted-foreground">pagamento único</span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                {data?.description || "Acesso válido até o fim do semestre-calendário (30/06 ou 31/12)."}
              </p>
            </div>

            <div className="flex flex-1 flex-col justify-between p-7">
              <ul className="space-y-2.5">
                {included.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7">
                <Link href="/checkout?plan=semester">
                  <Button
                    size="lg"
                    variant={annualEnabled ? "outline" : "default"}
                    className={
                      annualEnabled
                        ? "h-auto w-full rounded-xl border-[#0b1221] py-3.5 text-sm font-extrabold text-[#0b1221] hover:bg-slate-100"
                        : "h-auto w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-[#05131b] hover:bg-emerald-400"
                    }
                  >
                    Escolher plano semestral
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Plano Anual (exibido quando ativado no Admin) */}
          {annualEnabled && (
            <div className="flex flex-col overflow-hidden rounded-2xl border-2 border-[#0b1221] bg-white shadow-[0_24px_60px_-20px_rgba(11,18,33,0.24)]">
              <div className="bg-[#0b1221] px-7 py-6 text-white">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-code text-xs font-semibold uppercase tracking-[0.12em] text-emerald-400">
                    Educa-IA · Plano anual
                  </p>
                  <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                    {savingsText}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-display whitespace-nowrap text-4xl font-extrabold tracking-tight sm:text-5xl">
                    {isLoading ? <Loader2 className="h-9 w-9 animate-spin" /> : `R$ ${annualPrice}`}
                  </span>
                  <span className="text-sm text-slate-300">pagamento único · 12 meses</span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                  {data?.annualDescription || "Acesso completo por 12 meses corridos a partir da confirmação do pagamento."}
                </p>
              </div>

              <div className="flex flex-1 flex-col justify-between p-7">
                <ul className="space-y-2.5">
                  {included.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                  <li className="flex items-start gap-2.5 text-sm font-semibold text-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>Cobertura completa por 12 meses sem precisar renovar no meio do ano</span>
                  </li>
                </ul>

                <div className="mt-7">
                  <Link href="/checkout?plan=annual">
                    <Button
                      size="lg"
                      className="h-auto w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-[#05131b] hover:bg-emerald-400"
                    >
                      Escolher plano anual
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Liberação automática no e-mail após confirmação no Asaas
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-4 w-4 text-primary" />
            Pix ou cartão de crédito em ambiente seguro
          </span>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="faq" className="scroll-mt-16 bg-white py-16 md:py-24">
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-code text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Dúvidas comuns
            </p>
            <h2
              className="font-display mt-2 font-bold tracking-[-0.025em] text-foreground"
              style={{ fontSize: "clamp(1.65rem, 1.25rem + 1.2vw, 2.25rem)", lineHeight: 1.15 }}
            >
              Perguntas frequentes
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Ficou com alguma dúvida? Clique em <strong className="text-foreground">Suporte</strong>{" "}
              no canto inferior direito para falar direto com a equipe.
            </p>
          </div>

          <div className="divide-y divide-border border-y border-border lg:col-span-8">
            {FAQS.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex list-none items-center justify-between gap-4 text-left text-base font-bold text-foreground">
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    className="font-code text-lg leading-none text-slate-400 transition-transform duration-200 group-open:rotate-45 group-open:text-primary"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-muted-foreground">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#070d19] py-10 text-slate-300">
      <div className="container flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src="/images/educaia-logo.png"
            alt=""
            width={28}
            height={28}
            loading="lazy"
            className="h-7 w-7 rounded-md"
          />
          <div>
            <span className="font-display block text-sm font-bold text-white">
              Educa<span className="text-emerald-400">-IA</span>
            </span>
            <span className="block text-xs text-slate-400">educaia.site</span>
          </div>
        </div>

        <nav aria-label="Links do rodapé" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-400">
          <a href="#modulos" className="hover:text-white">Módulos</a>
          <a href="#tutoriais" className="hover:text-white">Tutoriais</a>
          <a href="/baixar" className="text-emerald-300 hover:text-emerald-200">Baixar Windows (.exe)</a>
          <a href="/baixar-mac" className="text-emerald-300 hover:text-emerald-200">Baixar Mac M1–M4</a>
          <a href="/baixar-mac-intel" className="text-slate-300 hover:text-white">Mac Intel</a>
          <Link href="/checkout" className="hover:text-white">Assinar</Link>
          <Link href="/privacy" className="hover:text-white">Privacidade</Link>
          <span className="text-xs text-slate-500">© {new Date().getFullYear()} Educa-IA</span>
        </nav>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Hero />
        <WhyDesktopSection />
        <ModuleExplorer />
        <GradeCorrectionSpotlight />
        <SecurityAndWorkflowBand />
        <Tutorials />
        <Pricing />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
