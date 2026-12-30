import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Home as HomeIcon,
  RotateCw,
  ShieldCheck,
  Trophy,
} from "lucide-react";

export type PreviewModuleId =
  | "planejamento"
  | "avaliacoes"
  | "frequencia"
  | "conteudo"
  | "pei"
  | "ranking";

const ROUTE_LABEL: Record<PreviewModuleId, string> = {
  planejamento: "Planejamento ativo",
  avaliacoes: "Avaliações ativo",
  frequencia: "Frequência ativo",
  conteudo: "Conteúdo ativo",
  pei: "Assistente PEI ativo",
  ranking: "Ranking por Blocos ativo",
};

const SIAP_PAGE_TITLE: Record<PreviewModuleId, string> = {
  planejamento: "Planejamento do Professor por Turma — Edição",
  avaliacoes: "Lançamento de Notas — Avaliação Bimestral",
  frequencia: "Frequência do Aluno — Diário de Classe",
  conteudo: "Conteúdo Programático — Registro de Aulas",
  pei: "Plano Educacional Individualizado (PEI) — Edição",
  ranking: "Relatório de Notas por Bloco — Consolidação",
};

function PanelHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="flex items-center justify-between border-b-2 border-emerald-400 bg-gradient-to-r from-[#0b1221] via-[#11223e] to-[#0d364d] px-3.5 py-2.5 text-white">
      <div className="flex items-center gap-2">
        <img
          src="/images/educaia-logo.png"
          alt=""
          width={22}
          height={22}
          className="h-5.5 w-5.5 rounded-md ring-1 ring-cyan-300/40"
        />
        <div className="leading-tight">
          <span className="font-code block text-[9px] font-semibold uppercase tracking-[0.12em] text-cyan-300">
            Educa-IA · {subtitle}
          </span>
          <span className="block text-xs font-bold text-white">{title}</span>
        </div>
      </div>
      <span className="flex h-5 w-5 items-center justify-center rounded bg-white/10 text-xs font-bold text-white/80">
        −
      </span>
    </div>
  );
}

function PlanejamentoPanelMock() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#c3dce9] bg-[#f6fbff] shadow-lg">
      <PanelHeader title="Planejamento com IA" subtitle="ATIVO" />
      <div className="space-y-2.5 p-3 text-[11px] text-slate-800">
        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1221] px-2 py-0.5 text-[10px] font-bold text-cyan-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            IA Educa-IA ativa
          </span>
          <span className="font-semibold text-teal-700">Revisa conectado ✓</span>
        </div>

        <div className="grid grid-cols-[72px_1fr] gap-2">
          <div className="rounded-lg border border-slate-200 bg-white p-2">
            <span className="block text-[9px] font-bold uppercase text-slate-500">Aulas</span>
            <span className="mt-0.5 block text-sm font-extrabold text-slate-900">04</span>
          </div>
          <div className="rounded-lg border border-dashed border-cyan-300 bg-cyan-50/50 p-2">
            <span className="block text-[9px] font-bold uppercase text-slate-500">Roteiro / Revisa</span>
            <span className="mt-0.5 block truncate font-semibold text-slate-800">
              Revisa Goiás · 2ª Série · 4º Bim
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800">Revisa Goiás · Sequência 03</span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-800">
              Ativado
            </span>
          </div>
          <p className="mt-1 text-[10px] text-slate-500">
            Habilidades DC-GOEM + Matriz SAEB D1, D3 e D5 vinculadas automaticamente.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <div className="col-span-2 rounded-lg bg-gradient-to-r from-[#0b192e] via-[#0d5c6b] to-[#0d9488] py-2 text-center text-[11px] font-bold text-white">
            Gerar planejamentos
          </div>
          <div className="rounded-lg border border-slate-200 bg-white py-1.5 text-center text-[10px] font-bold text-slate-700">
            Aplicar próxima aula
          </div>
          <div className="rounded-lg border border-slate-200 bg-white py-1.5 text-center text-[10px] font-bold text-slate-700">
            Aplicar todas (4)
          </div>
        </div>
      </div>
    </div>
  );
}

function AvaliacoesPanelMock() {
  const students = [
    { num: "01", name: "Ana Clara Oliveira", score: "9/10", status: "ok" },
    { num: "02", name: "Bruno Henrique Silva", score: "8/10", status: "warn" },
    { num: "03", name: "Carla Mendes Souza", score: "10/10", status: "ok" },
    { num: "04", name: "Diego Ferreira Lima", score: "7/10", status: "ok" },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-[#c3dce9] bg-[#f6fbff] shadow-lg">
      <PanelHeader title="Correção de Avaliações" subtitle="PRÉVIA SEGURA" />
      <div className="space-y-2.5 p-3 text-[11px] text-slate-800">
        <div className="flex items-center justify-between rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 py-1.5 text-[10px] font-semibold text-teal-900">
          <span>Gabarito lido · 32 folhas numeradas</span>
          <span className="font-code font-bold">1 alerta</span>
        </div>

        <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
          {students.map((st) => (
            <div key={st.num} className="flex items-center justify-between px-2.5 py-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-code text-[10px] font-bold text-slate-400">#{st.num}</span>
                <span className="truncate font-semibold text-slate-800">{st.name}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-code font-bold text-slate-900">{st.score}</span>
                {st.status === "ok" ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                    <AlertTriangle className="h-3 w-3" />
                    Rasura Q4
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-lg bg-gradient-to-r from-[#0b192e] via-[#0d5c6b] to-[#0d9488] py-2 text-center text-[11px] font-bold text-white">
          Preencher grade pela prévia (sem salvar automático)
        </div>
      </div>
    </div>
  );
}

function FrequenciaPanelMock() {
  const months = ["Ago", "Set", "Out", "Nov", "Dez"];
  return (
    <div className="overflow-hidden rounded-xl border border-[#c3dce9] bg-[#f6fbff] shadow-lg">
      <PanelHeader title="Frequência Automática" subtitle="EM LOTE" />
      <div className="space-y-2.5 p-3 text-[11px] text-slate-800">
        <div className="rounded-lg border border-slate-200 bg-white p-2.5">
          <span className="block text-[9px] font-bold uppercase text-slate-500">Meses selecionados</span>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {months.map((m, i) => (
              <span
                key={m}
                className={`rounded-md px-2 py-1 text-[10px] font-bold ${
                  i < 4
                    ? "bg-[#0b1221] text-emerald-300"
                    : "border border-slate-200 bg-slate-50 text-slate-400"
                }`}
              >
                {m} {i < 4 ? "✓" : ""}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-2.5">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-bold text-slate-700">Outubro · Dia 18/22</span>
            <span className="font-code font-bold text-teal-700">82%</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500" />
          </div>
          <p className="mt-1.5 text-[10px] text-slate-500">
            Presenças salvas com validação automática de carregamento do SIAP.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <div className="rounded-lg bg-gradient-to-r from-[#0b192e] to-[#0d9488] py-2 text-center font-bold text-white">
            Iniciar
          </div>
          <div className="rounded-lg border border-rose-200 bg-rose-50 py-2 text-center font-bold text-rose-700">
            Parar
          </div>
        </div>
      </div>
    </div>
  );
}

function ConteudoPanelMock() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#c3dce9] bg-[#f6fbff] shadow-lg">
      <PanelHeader title="Conteúdo Programático" subtitle="REGISTRO DIÁRIO" />
      <div className="space-y-2.5 p-3 text-[11px] text-slate-800">
        <div className="rounded-lg border border-slate-200 bg-white p-2.5">
          <span className="block text-[9px] font-bold uppercase text-slate-500">Materiais de apoio</span>
          <div className="mt-1.5 space-y-1">
            {["Material Revisa Goiás", "Livro Didático Integrado", "Quadro e Atividades Dirigidas"].map(
              (mat) => (
                <div key={mat} className="flex items-center gap-2 text-[10.5px] font-semibold text-slate-700">
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded bg-teal-600 text-white">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  {mat}
                </div>
              )
            )}
          </div>
        </div>
        <div className="rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 py-2 text-[10px] font-semibold text-teal-900">
          2 aulas detectadas em 16/10 · Materiais vinculados sem repetição.
        </div>
        <div className="rounded-lg bg-gradient-to-r from-[#0b192e] to-[#0d9488] py-2 text-center font-bold text-white">
          Executar lançamento por mês
        </div>
      </div>
    </div>
  );
}

function PeiPanelMock() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#c3dce9] bg-[#f6fbff] shadow-lg">
      <PanelHeader title="Assistente PEI" subtitle="INCLUSÃO" />
      <div className="space-y-2.5 p-3 text-[11px] text-slate-800">
        <div className="grid grid-cols-2 gap-1.5">
          {[
            ["Turma", "2ª Série A"],
            ["Bimestre", "4º Bimestre"],
            ["Disciplina", "Língua Portuguesa"],
            ["Necessidade", "TEA"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5">
              <span className="block text-[9px] text-slate-400">{k}</span>
              <span className="block truncate font-bold text-slate-800">{v}</span>
            </div>
          ))}
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-2 text-[10px] text-slate-600">
          Preenche automaticamente expectativas, conteúdos adaptados, estratégias e procedimentos avaliativos no formulário do SIAP.
        </div>
        <div className="rounded-lg bg-gradient-to-r from-[#0b192e] to-[#0d9488] py-2 text-center font-bold text-white">
          Gerar PEI com Inteligência Artificial
        </div>
      </div>
    </div>
  );
}

function RankingPanelMock() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#c3dce9] bg-[#f6fbff] shadow-lg">
      <PanelHeader title="Ranking por Blocos" subtitle="CONSOLIDAÇÃO PDF" />
      <div className="space-y-2.5 p-3 text-[11px] text-slate-800">
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-lg border border-slate-200 bg-white p-2">
            <span className="font-code text-[10px] font-bold text-slate-400">2º</span>
            <span className="mt-0.5 block truncate font-bold text-slate-800">Lucas M.</span>
            <span className="font-code text-[10px] font-bold text-teal-700">91,4%</span>
          </div>
          <div className="rounded-lg border border-emerald-400 bg-[#0b1221] p-2 text-white">
            <span className="font-code text-[10px] font-bold text-emerald-400">1º</span>
            <span className="mt-0.5 block truncate font-bold">Sofia R.</span>
            <span className="font-code text-[10px] font-bold text-cyan-300">96,2%</span>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-2">
            <span className="font-code text-[10px] font-bold text-slate-400">3º</span>
            <span className="mt-0.5 block truncate font-bold text-slate-800">Pedro H.</span>
            <span className="font-code text-[10px] font-bold text-teal-700">88,7%</span>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px] text-slate-600">
          8 relatórios capturados no SIAP · Modalidade: Avaliação por Bloco.
        </div>
        <div className="rounded-lg bg-gradient-to-r from-[#0b192e] to-[#0d9488] py-2 text-center font-bold text-white">
          Gerar PDF organizado com pódio
        </div>
      </div>
    </div>
  );
}

export function ModulePanelCard({ moduleId }: { moduleId: PreviewModuleId }) {
  switch (moduleId) {
    case "avaliacoes":
      return <AvaliacoesPanelMock />;
    case "frequencia":
      return <FrequenciaPanelMock />;
    case "conteudo":
      return <ConteudoPanelMock />;
    case "pei":
      return <PeiPanelMock />;
    case "ranking":
      return <RankingPanelMock />;
    default:
      return <PlanejamentoPanelMock />;
  }
}

export function DesktopAppFrame({
  activeModule,
  onSelectModule,
}: {
  activeModule: PreviewModuleId;
  onSelectModule: (id: PreviewModuleId) => void;
}) {
  const quickTabs: { id: PreviewModuleId; label: string; icon: typeof BookOpen }[] = [
    { id: "planejamento", label: "Planejamento", icon: BookOpen },
    { id: "avaliacoes", label: "Avaliações", icon: ClipboardCheck },
    { id: "frequencia", label: "Frequência", icon: CalendarCheck2 },
    { id: "conteudo", label: "Conteúdo", icon: FileText },
    { id: "pei", label: "PEI", icon: ShieldCheck },
    { id: "ranking", label: "Ranking", icon: Trophy },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0b1221] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.65)]">
      {/* Barra superior real do Educa-IA Desktop */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0d1629] px-3.5 py-2.5 text-xs text-slate-200">
        <div className="flex items-center gap-2.5">
          <img
            src="/images/educaia-logo.png"
            alt="Educa-IA"
            width={24}
            height={24}
            className="h-6 w-6 rounded-md ring-1 ring-cyan-400/35"
          />
          <span className="font-bold tracking-tight text-white">
            Educa<span className="text-emerald-400">-IA</span>
          </span>
          <div className="hidden sm:flex items-center gap-1 pl-2 text-slate-400">
            <span className="rounded bg-white/5 p-1"><ArrowLeft className="h-3 w-3" /></span>
            <span className="rounded bg-white/5 p-1"><ArrowRight className="h-3 w-3" /></span>
            <span className="rounded bg-white/5 p-1"><RotateCw className="h-3 w-3" /></span>
            <span className="ml-1 inline-flex items-center gap-1 rounded bg-white/5 px-2 py-0.5 text-[10px] text-slate-200">
              <HomeIcon className="h-3 w-3 text-cyan-400" /> Início SIAP
            </span>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {ROUTE_LABEL[activeModule]}
        </span>

        <span className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-200">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Licença ativa
        </span>
      </div>

      {/* Área interna simulando o portal SIAP + painel flutuante Educa-IA */}
      <div className="grid gap-4 bg-[#eef2f6] p-4 md:grid-cols-12">
        {/* Lado esquerdo: contexto da tela oficial do SIAP */}
        <div className="hidden md:col-span-5 md:flex md:flex-col md:justify-between rounded-xl border border-slate-300/80 bg-white p-3.5 text-slate-700 shadow-xs">
          <div>
            <div className="rounded-lg bg-[#1d4d85] px-3 py-2 text-white">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-blue-200">
                Portal SIAP · SEDUC Goiás
              </span>
              <span className="mt-0.5 block text-xs font-bold leading-snug">
                {SIAP_PAGE_TITLE[activeModule]}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-[10px]">
              <div className="rounded border border-slate-200 bg-slate-50 px-2 py-1.5">
                <span className="block text-slate-400">Ano / Série</span>
                <span className="font-bold text-slate-800">2026 · 2ª Série</span>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 px-2 py-1.5">
                <span className="block text-slate-400">Turma / Turno</span>
                <span className="font-bold text-slate-800">2A · Matutino</span>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              <div className="rounded border border-slate-200 p-2">
                <span className="block text-[9px] font-bold uppercase text-[#1d4d85]">
                  Habilidades & Matriz SAEB
                </span>
                <div className="mt-1.5 space-y-1">
                  <div className="h-2 w-11/12 rounded bg-slate-200" />
                  <div className="h-2 w-4/5 rounded bg-slate-200" />
                  <div className="h-2 w-3/4 rounded bg-emerald-200" />
                </div>
              </div>
              <div className="rounded border border-slate-200 p-2">
                <span className="block text-[9px] font-bold uppercase text-[#1d4d85]">
                  Campos preenchidos pelo Educa-IA
                </span>
                <div className="mt-1.5 space-y-1">
                  <div className="h-2 w-full rounded bg-slate-200" />
                  <div className="h-2 w-5/6 rounded bg-slate-200" />
                </div>
              </div>
            </div>
          </div>

          <p className="mt-3 border-t border-slate-100 pt-2 text-[10px] text-slate-500">
            Login institucional salvo localmente com criptografia do Windows.
          </p>
        </div>

        {/* Lado direito: painel real do módulo Educa-IA */}
        <div className="md:col-span-7">
          <ModulePanelCard moduleId={activeModule} />
        </div>
      </div>

      {/* Seletor rápido interativo dos 6 módulos */}
      <div className="flex flex-wrap items-center gap-1.5 border-t border-white/10 bg-[#0a1222] px-3.5 py-2.5">
        {quickTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === activeModule;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectModule(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                isActive
                  ? "bg-emerald-400 text-[#05131b]"
                  : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
