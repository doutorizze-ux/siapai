import { useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  Check,
  Loader2,
  Monitor,
  Play,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";

type ModuleItem = {
  id: string;
  number: string;
  shortName: string;
  category: string;
  title: string;
  summary: string;
  highlights: string[];
  image: string;
  alt: string;
};

const MODULES: ModuleItem[] = [
  {
    id: "planejamento",
    number: "01",
    shortName: "Planejamento & Revisa",
    category: "PLANEJAMENTO DE AULAS",
    title: "Gere aulas alinhadas às habilidades reais da sua turma no SIAP",
    summary:
      "O painel lê disciplina, série, bimestre e eixo direto da tela aberta do SIAP. Você informa a quantidade de aulas, cola um tema ou ativa o catálogo do Revisa Goiás e acompanha cada preenchimento.",
    highlights: [
      "Seleciona habilidades, Matriz SAEB, objetos de conhecimento, metodologia e avaliação",
      "Integração com o catálogo oficial do Revisa Goiás por sequência, atividade ou página",
      "Reaproveitamento de lotes salvos e replicação para turmas da mesma série",
    ],
    image: "/images/siapai-modulos/planejamento-revisa.png",
    alt: "Tela do módulo de Planejamento e Revisa Goiás no Educa-IA",
  },
  {
    id: "avaliacoes",
    number: "02",
    shortName: "Correção de Avaliações",
    category: "LANÇAMENTO DE NOTAS",
    title: "Do gabarito e folhas numeradas para uma prévia auditável",
    summary:
      "Envie a foto do gabarito e até 60 folhas numeradas dos estudantes. O Educa-IA sinaliza qualquer rasura, número ilegível ou resposta em branco para conferência antes de preencher a grade.",
    highlights: [
      "Leitura em lote de até 60 folhas de resposta por envio",
      "Prévia individual por estudante com alertas claros para revisão docente",
      "Preenche a grade somente após sua aprovação — sem salvar sem conferência",
    ],
    image: "/images/siapai-modulos/correcao-avaliacoes.png",
    alt: "Tela do módulo de Correção de Avaliações no Educa-IA",
  },
  {
    id: "frequencia",
    number: "03",
    shortName: "Frequência Automática",
    category: "DIÁRIO DE FREQUÊNCIA",
    title: "Percorra os meses letivos sem clicar dia por dia",
    summary:
      "Escolha exatamente os meses que deseja processar no diário de frequência. O Educa-IA avança dia a dia, valida o carregamento do SIAP e mantém o controle do progresso em tempo real.",
    highlights: [
      "Seleção livre dos meses que devem ser executados",
      "Retomada automática caso a página do SIAP recarregue no meio do processo",
      "Botão de parada imediata a qualquer momento",
    ],
    image: "/images/siapai-modulos/frequencia-automatica.png",
    alt: "Tela do módulo de Frequência Automática no Educa-IA",
  },
  {
    id: "conteudo",
    number: "04",
    shortName: "Conteúdo Programático",
    category: "REGISTRO DE CONTEÚDO",
    title: "Lançamento organizado por mês e material didático",
    summary:
      "Defina os meses e os materiais de apoio utilizados nas aulas. O módulo detecta múltiplas aulas no mesmo dia e lida com oscilações do portal automaticamente.",
    highlights: [
      "Marcação dos materiais de apoio diretamente no painel lateral",
      "Tratamento automático de múltiplas aulas na mesma data",
      "Histórico de execução claro para conferir o que já foi lançado",
    ],
    image: "/images/siapai-modulos/conteudo-programatico.png",
    alt: "Tela do módulo de Conteúdo Programático no Educa-IA",
  },
  {
    id: "pei",
    number: "05",
    shortName: "Assistente PEI",
    category: "EDUCAÇÃO INCLUSIVA",
    title: "Construa o PEI respeitando o contexto real do estudante",
    summary:
      "A partir das potencialidades, necessidades e disciplina preenchidas no SIAP, o Assistente PEI estrutura expectativas, conteúdos, estratégias e procedimentos adaptados.",
    highlights: [
      "Lê automaticamente turma, bimestre, disciplina e necessidade registrada",
      "Campo opcional para orientações específicas do professor",
      "Preenche os quatro campos pedagógicos do PEI em um clique para revisão",
    ],
    image: "/images/siapai-modulos/pei-com-ia.png",
    alt: "Tela do módulo Assistente PEI no Educa-IA",
  },
  {
    id: "ranking",
    number: "06",
    shortName: "Ranking por Blocos",
    category: "CONSOLIDAÇÃO BIMESTRAL",
    title: "Relatório consolidado e PDF pronto para coordenação",
    summary:
      "Capture os relatórios das disciplinas avaliadas no bloco, consolide a soma de acertos e gere um documento PDF organizado com classificação geral e pódio dos destaques.",
    highlights: [
      "Consolidação fiel baseada exclusivamente nos relatórios oficiais do SIAP",
      "Separação por modalidade de avaliação sem misturar critérios",
      "Exportação em PDF formatado para impressão ou conselho de classe",
    ],
    image: "/images/siapai-modulos/ranking-blocos.png",
    alt: "Tela do módulo Ranking por Blocos no Educa-IA",
  },
];

const FAQS = [
  {
    q: "O Educa-IA precisa de extensão no Google Chrome?",
    a: "Não. O Educa-IA é um aplicativo desktop próprio para Windows. Você instala uma única vez, abre o programa pelo atalho na Área de Trabalho e acessa o SIAP diretamente por dentro dele, sem depender de extensões ou configurações de navegador.",
  },
  {
    q: "Como funciona a validade do plano semestral?",
    a: "É pagamento único por semestre-calendário, sem assinatura recorrente nem cobrança surpresa: compras confirmadas de janeiro a junho valem até 30/06; compras confirmadas de julho a dezembro valem até 31/12.",
  },
  {
    q: "Quando preciso atualizar o aplicativo?",
    a: "O programa foi projetado para receber melhorias nos módulos sem exigir que você fique reinstalando tudo manualmente a cada ajuste no SIAP.",
  },
  {
    q: "A licença pode ser compartilhada entre vários professores?",
    a: "Não. Cada licença é individual e vinculada ao titular cadastrado no SIAP e ao equipamento autorizado, garantindo estabilidade do serviço e proteção da conta.",
  },
  {
    q: "O Educa-IA salva notas ou planejamentos sem minha conferência?",
    a: "Você mantém o controle em todas as etapas. Na correção de avaliações, a prévia mostra cada aluno e marca qualquer rasura ou ilegibilidade antes de preencher a grade — e nunca salva o formulário final do SIAP sem sua confirmação.",
  },
  {
    q: "Meus dados e senhas do SIAP ficam seguros?",
    a: "Sim. O acesso ao SIAP ocorre diretamente no aplicativo instalado no seu próprio computador, com sessão armazenada com criptografia nativa do Windows (DPAPI). Nenhum terceiro recebe sua senha institucional.",
  },
];

function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/92 backdrop-blur-md">
      <div className="container flex min-h-16 items-center justify-between gap-4 py-2">
        <a
          href="#"
          className="flex items-center gap-2.5 text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <img
            src="/images/educaia-logo.png"
            alt="Educa-IA"
            width={34}
            height={34}
            className="h-8.5 w-8.5 rounded-lg shadow-xs"
          />
          <span className="text-lg font-extrabold tracking-tight">
            Educa<span className="text-primary">-IA</span>
          </span>
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-muted-foreground"
        >
          <a href="#modulos" className="transition-colors hover:text-foreground">
            Módulos
          </a>
          <a href="#como-funciona" className="transition-colors hover:text-foreground">
            Como funciona
          </a>
          <a href="#correcao-avaliacoes" className="transition-colors hover:text-foreground">
            Avaliações
          </a>
          <a href="#tutoriais" className="transition-colors hover:text-foreground">
            Tutoriais
          </a>
          <a href="#preco" className="transition-colors hover:text-foreground">
            Plano
          </a>
          <a href="#faq" className="transition-colors hover:text-foreground">
            Dúvidas
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link href="/checkout">
            <Button
              size="sm"
              className="rounded-lg bg-[#0b1221] px-4 text-white hover:bg-[#162238]"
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
  return (
    <section className="border-b border-border/80">
      <div className="container py-14 md:py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <p className="font-code text-xs font-medium uppercase tracking-[0.14em] text-primary">
              Software desktop para Windows · SIAP Goiás
            </p>

            <h1
              className="font-display mt-4 font-semibold tracking-[-0.025em] text-foreground"
              style={{
                fontSize: "clamp(2.15rem, 1.4rem + 2.4vw, 3.45rem)",
                lineHeight: 1.08,
              }}
            >
              Menos horas preenchendo formulários no SIAP. Mais tempo para ensinar.
            </h1>

            <p className="mt-6 max-w-[54ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
              O <strong className="font-semibold text-foreground">Educa-IA</strong> é um programa
              para Windows onde você acessa o SIAP e resolve planejamento com IA, Revisa Goiás,
              frequência, conteúdo programático, PEI, correção de avaliações e ranking no mesmo lugar.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link href="/checkout">
                <Button
                  size="lg"
                  className="h-auto rounded-lg bg-[#0b1221] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#162238]"
                >
                  Assinar plano semestral
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </Link>
              <a href="#modulos">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-auto rounded-lg border-border bg-white px-5 py-3.5 text-sm font-semibold text-foreground hover:bg-secondary"
                >
                  Explorar os módulos
                </Button>
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-6 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <Monitor className="h-4 w-4 text-primary" />
                Sem extensão no Chrome
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Pagamento único semestral
              </span>
              <span className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                Liberação imediata no e-mail
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="overflow-hidden rounded-xl border border-[#d6d2c8] bg-[#0b1221] shadow-[0_24px_60px_-18px_rgba(11,18,33,0.28)]">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <img
                    src="/images/educaia-logo.png"
                    alt=""
                    width={18}
                    height={18}
                    className="h-4.5 w-4.5 rounded"
                  />
                  <span className="font-semibold text-white">Educa-IA Desktop</span>
                  <span className="hidden sm:inline text-slate-400">· siap.educacao.go.gov.br</span>
                </div>
                <span className="font-code text-[11px] text-emerald-400">Windows x64</span>
              </div>
              <img
                src="/images/siapai-painel-planejamento.png"
                alt="Interface do Educa-IA operando o painel de planejamento integrado ao SIAP"
                fetchPriority="high"
                width={1200}
                height={760}
                className="block w-full bg-white object-cover"
              />
            </figure>
            <p className="mt-3 text-xs text-muted-foreground">
              Captura real do painel de planejamento integrado à tela oficial de edição de aulas do SIAP.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function FactsStrip() {
  const facts = [
    {
      figure: "06 módulos",
      detail: "Planejamento & Revisa, Frequência, Conteúdo, PEI, Avaliações e Ranking por Blocos.",
    },
    {
      figure: "1 programa",
      detail: "Instale no Windows uma única vez e entre direto no SIAP com seu login salvo localmente.",
    },
    {
      figure: "Sem mensalidade",
      detail: "Pagamento único por semestre-calendário via Pix ou cartão de crédito, sem renovação oculta.",
    },
    {
      figure: "Revisão humana",
      detail: "Prévia conferível para provas e aulas. Nada é gravado no SIAP sem o seu comando.",
    },
  ];

  return (
    <section aria-label="Resumo da plataforma" className="border-b border-border/80 bg-white">
      <div className="container">
        <dl className="grid divide-y divide-border sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
          {facts.map((item) => (
            <div key={item.figure} className="py-7 sm:px-6 first:sm:pl-0 last:sm:pr-0">
              <dt className="font-display text-xl font-semibold text-foreground">{item.figure}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function ModuleExplorer() {
  const [selectedId, setSelectedId] = useState<string>(MODULES[0].id);
  const active = MODULES.find((m) => m.id === selectedId) ?? MODULES[0];

  return (
    <section id="modulos" className="scroll-mt-16 py-16 md:py-24">
      <div className="container">
        <div className="max-w-2xl">
          <p className="font-code text-xs font-medium uppercase tracking-[0.14em] text-primary">
            Módulos na prática
          </p>
          <h2
            className="font-display mt-3 font-semibold tracking-[-0.02em] text-foreground"
            style={{ fontSize: "clamp(1.75rem, 1.3rem + 1.4vw, 2.5rem)", lineHeight: 1.14 }}
          >
            Cada tarefa repetitiva do SIAP, com um painel pensado para ela.
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            Selecione um módulo abaixo para ver a tela real e entender o que o Educa-IA executa em cada etapa.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Menu lateral numerado */}
          <div
            role="tablist"
            aria-label="Módulos do Educa-IA"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1 lg:gap-1.5"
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
                  className={`group flex items-start gap-3.5 rounded-xl border px-4 py-3.5 text-left transition-colors ${
                    isSelected
                      ? "border-[#0b1221] bg-[#0b1221] text-white"
                      : "border-border bg-white text-foreground hover:border-foreground/30 hover:bg-secondary/60"
                  }`}
                >
                  <span
                    className={`font-code mt-0.5 text-xs font-semibold ${
                      isSelected ? "text-emerald-400" : "text-muted-foreground"
                    }`}
                  >
                    {mod.number}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold leading-snug">{mod.shortName}</span>
                    <span
                      className={`mt-0.5 hidden text-xs lg:block ${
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

          {/* Vitrine do módulo selecionado */}
          <div
            role="tabpanel"
            className="overflow-hidden rounded-2xl border border-border bg-white shadow-xs lg:col-span-8"
          >
            <div className="grid md:grid-cols-12">
              <div className="flex items-center justify-center border-b border-border bg-[#f4f2ec] p-6 md:col-span-6 md:border-b-0 md:border-r">
                <img
                  key={active.image}
                  src={active.image}
                  alt={active.alt}
                  loading="lazy"
                  className="max-h-[420px] w-auto max-w-full rounded-xl border border-black/10 shadow-lg"
                />
              </div>
              <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
                <div>
                  <p className="font-code text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                    {active.number} · {active.category}
                  </p>
                  <h3 className="font-display mt-3 text-2xl font-semibold leading-snug text-foreground">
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
                </div>

                <div className="mt-7 pt-4">
                  <Link href="/checkout">
                    <Button
                      variant="outline"
                      className="w-full justify-between rounded-lg border-foreground/20 font-semibold hover:bg-secondary"
                    >
                      Liberar todos os módulos
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HowItWorksBand() {
  const steps = [
    {
      num: "01",
      title: "Ative sua licença semestral",
      desc: "Conclua o pagamento único via Pix ou cartão de crédito. Assim que o Asaas confirma, o e-mail informado na compra já fica liberado automaticamente.",
    },
    {
      num: "02",
      title: "Instale o Educa-IA no Windows",
      desc: "Baixe o instalador oficial e conclua em poucos cliques. O ícone aparece na Área de Trabalho e no Menu Iniciar — sem extensões nem modo desenvolvedor.",
    },
    {
      num: "03",
      title: "Entre no SIAP e trabalhe no seu ritmo",
      desc: "Faça o login institucional dentro do próprio Educa-IA, valide seu e-mail uma vez e acesse os painéis prontos em cada tela do SIAP.",
    },
  ];

  return (
    <section id="como-funciona" className="scroll-mt-16 bg-[#0b1221] py-16 text-slate-100 md:py-24">
      <div className="container">
        <div className="max-w-2xl">
          <p className="font-code text-xs font-medium uppercase tracking-[0.14em] text-emerald-400">
            Fluxo de uso
          </p>
          <h2
            className="font-display mt-3 font-semibold tracking-[-0.02em] text-white"
            style={{ fontSize: "clamp(1.75rem, 1.3rem + 1.4vw, 2.5rem)", lineHeight: 1.14 }}
          >
            Do pagamento ao primeiro planejamento em poucos minutos.
          </h2>
        </div>

        <ol className="mt-12 grid gap-8 border-t border-white/15 pt-10 md:grid-cols-3">
          {steps.map((step) => (
            <li key={step.num} className="space-y-3">
              <span className="font-code text-sm font-semibold text-emerald-400">
                PASSO {step.num}
              </span>
              <h3 className="text-lg font-bold text-white">{step.title}</h3>
              <p className="text-sm leading-relaxed text-slate-300">{step.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function GradeCorrectionSpotlight() {
  const stages = [
    {
      title: "Envie o gabarito oficial",
      desc: "Envie a imagem do gabarito da avaliação para que o sistema mapeie as alternativas corretas.",
    },
    {
      title: "Envie as folhas numeradas (até 60)",
      desc: "Envie as folhas dos alunos com o número preenchido no campo Nº — o módulo organiza cada estudante automaticamente.",
    },
    {
      title: "Revise a prévia antes do lançamento",
      desc: "Qualquer rasura, marcação dupla ou número ilegível aparece destacado na prévia para você ajustar.",
    },
    {
      title: "Preenchimento sob seu comando",
      desc: "Após conferir, clique em preencher grade. O Educa-IA marca acertos e presenças, mas não salva o formulário do SIAP automaticamente.",
    },
  ];

  return (
    <section id="correcao-avaliacoes" className="scroll-mt-16 border-b border-border/80 bg-white py-16 md:py-24">
      <div className="container">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-code text-xs font-medium uppercase tracking-[0.14em] text-primary">
              Correção de avaliações com prévia segura
            </p>
            <h2
              className="font-display mt-3 font-semibold tracking-[-0.02em] text-foreground"
              style={{ fontSize: "clamp(1.75rem, 1.3rem + 1.4vw, 2.5rem)", lineHeight: 1.14 }}
            >
              Corrija a turma inteira sem abrir mão da conferência.
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              Chega de passar o fim de semana transcrevendo gabarito linha por linha no SIAP.
            </p>

            <ol className="mt-8 space-y-5">
              {stages.map((stage, idx) => (
                <li key={stage.title} className="flex items-start gap-4">
                  <span className="font-code mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-xs font-semibold text-foreground">
                    {idx + 1}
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
            <div className="rounded-2xl border border-border bg-[#f4f2ec] p-6 sm:p-8">
              <img
                src="/images/siapai-modulos/correcao-avaliacoes.png"
                alt="Prévia auditável de correção de avaliações no Educa-IA"
                loading="lazy"
                className="mx-auto max-h-[460px] w-auto max-w-full rounded-xl border border-black/10 shadow-lg"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Tutorials() {
  const { data: tutorials, isLoading } = trpc.commerce.tutorials.useQuery();

  if (!isLoading && (!tutorials || tutorials.length === 0)) return null;

  return (
    <section id="tutoriais" className="scroll-mt-16 border-b border-border/80 py-16 md:py-24">
      <div className="container">
        <div className="max-w-2xl">
          <p className="font-code text-xs font-medium uppercase tracking-[0.14em] text-primary">
            Demonstrações em vídeo
          </p>
          <h2
            className="font-display mt-3 font-semibold tracking-[-0.02em] text-foreground"
            style={{ fontSize: "clamp(1.75rem, 1.3rem + 1.4vw, 2.5rem)", lineHeight: 1.14 }}
          >
            Veja cada módulo funcionando antes de começar.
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
                className="overflow-hidden rounded-xl border border-border bg-white"
              >
                <div className="relative aspect-video bg-[#0b1221]">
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
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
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
  const price = data
    ? (data.priceCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })
    : "59,90";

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
    <section id="preco" className="scroll-mt-16 border-b border-border/80 bg-white py-16 md:py-24">
      <div className="container">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="font-code text-xs font-medium uppercase tracking-[0.14em] text-primary">
              Investimento transparente
            </p>
            <h2
              className="font-display mt-3 font-semibold tracking-[-0.02em] text-foreground"
              style={{ fontSize: "clamp(1.75rem, 1.3rem + 1.4vw, 2.5rem)", lineHeight: 1.14 }}
            >
              Pagamento único por semestre. Sem mensalidade escondida.
            </h2>
            <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-muted-foreground">
              Você paga uma vez e usa todos os recursos até o encerramento do semestre-calendário
              (30/06 para compras no 1º semestre ou 31/12 para compras no 2º semestre).
            </p>

            <div className="mt-8 space-y-3 border-t border-border pt-6 text-sm text-muted-foreground">
              <p>
                <strong className="font-semibold text-foreground">Ativação automática:</strong>{" "}
                assim que o pagamento é confirmado pelo Asaas, o e-mail informado na compra já fica
                liberado.
              </p>
              <p>
                <strong className="font-semibold text-foreground">Licença individual:</strong>{" "}
                vinculada ao titular no SIAP para proteger seu acesso e manter o desempenho da IA.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#0b1221] bg-background shadow-[0_20px_50px_-20px_rgba(11,18,33,0.22)]">
              <div className="bg-[#0b1221] px-7 py-6 text-white">
                <p className="font-code text-xs uppercase tracking-[0.12em] text-emerald-400">
                  {data?.name ? data.name.replace(/SiapAI|PlanejaPro\s*SIAP/gi, "Educa-IA") : "Educa-IA"} · Plano semestral
                </p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                    {isLoading ? (
                      <Loader2 className="h-9 w-9 animate-spin" />
                    ) : (
                      `R$ ${price}`
                    )}
                  </span>
                  <span className="text-sm text-slate-300">pagamento único</span>
                </div>
              </div>

              <div className="p-7">
                <ul className="space-y-2.5">
                  {included.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7">
                  <Link href="/checkout">
                    <Button
                      size="lg"
                      className="h-auto w-full rounded-lg bg-[#0b7a63] py-3.5 text-sm font-semibold text-white hover:bg-[#096451]"
                    >
                      Comprar agora — Pix ou cartão
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Button>
                  </Link>
                  <p className="mt-3 text-center text-xs text-muted-foreground">
                    Ambiente de pagamento processado pelo Asaas. Não armazenamos dados de cartão.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="faq" className="scroll-mt-16 py-16 md:py-24">
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-code text-xs font-medium uppercase tracking-[0.14em] text-primary">
              Dúvidas comuns
            </p>
            <h2
              className="font-display mt-3 font-semibold tracking-[-0.02em] text-foreground"
              style={{ fontSize: "clamp(1.65rem, 1.25rem + 1.2vw, 2.25rem)", lineHeight: 1.15 }}
            >
              Perguntas frequentes
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Ainda com alguma dúvida sobre compatibilidade ou licença? Use o botão{" "}
              <strong className="font-semibold text-foreground">Suporte</strong> no canto inferior
              direito.
            </p>
          </div>

          <div className="divide-y divide-border border-y border-border lg:col-span-8">
            {FAQS.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex list-none items-center justify-between gap-4 text-left text-base font-semibold text-foreground">
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    className="font-code text-lg leading-none text-muted-foreground transition-transform duration-200 group-open:rotate-45 group-open:text-primary"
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
    <footer className="border-t border-border bg-white py-10">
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
            <span className="block text-sm font-bold text-foreground">Educa-IA</span>
            <span className="block text-xs text-muted-foreground">educaia.site</span>
          </div>
        </div>

        <nav aria-label="Links do rodapé" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <a href="#modulos" className="hover:text-foreground">Módulos</a>
          <a href="#tutoriais" className="hover:text-foreground">Tutoriais</a>
          <Link href="/checkout" className="hover:text-foreground">Assinar</Link>
          <Link href="/privacy" className="hover:text-foreground">Privacidade</Link>
          <span className="text-xs">© {new Date().getFullYear()} Educa-IA</span>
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
        <FactsStrip />
        <ModuleExplorer />
        <HowItWorksBand />
        <GradeCorrectionSpotlight />
        <Tutorials />
        <Pricing />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
