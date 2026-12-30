import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

function Privacy() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-background/92 backdrop-blur-md">
        <div className="container flex min-h-16 items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="icon" className="shrink-0" aria-label="Voltar para início">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <a href="/" className="flex items-center gap-2 font-extrabold text-foreground">
            <img src="/images/educaia-logo.png" alt="Educa-IA" width={28} height={28} className="h-7 w-7 rounded-md" />
            <span>Educa<span className="text-primary">-IA</span></span>
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-12">
        <p className="font-code text-xs font-medium uppercase tracking-[0.14em] text-primary">
          Transparência e segurança
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold text-foreground">
          Política de Privacidade — Educa-IA
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">Última atualização: 30 de dezembro de 2026</p>

        <section className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
          <p>
            Esta Política de Privacidade descreve como o aplicativo desktop <strong className="text-foreground">Educa-IA</strong>{" "}
            e o site <a className="font-medium text-primary underline" href="https://educaia.site">educaia.site</a> tratam as
            informações dos professores e usuários licenciados.
          </p>

          <h2 className="font-display pt-2 text-xl font-semibold text-foreground">1. Dados utilizados</h2>
          <p>O Educa-IA utiliza somente os dados estritamente necessários para operar os módulos contratados:</p>
          <ul className="list-disc space-y-1.5 pl-6">
            <li><strong className="text-foreground">E-mail de licença:</strong> usado para ativação e validação da assinatura semestral.</li>
            <li><strong className="text-foreground">Identificação de titularidade e dispositivo:</strong> nome exibido no SIAP e identificador técnico local para impedir uso indevido ou compartilhamento não autorizado da licença.</li>
            <li><strong className="text-foreground">Conteúdo das telas do SIAP:</strong> lido e preenchido localmente quando o professor aciona um módulo (planejamento, frequência, conteúdo programático, PEI, avaliações ou ranking).</li>
          </ul>

          <h2 className="font-display pt-2 text-xl font-semibold text-foreground">2. Uso dos dados</h2>
          <p>
            As informações são utilizadas exclusivamente para validar sua licença, gerar conteúdos pedagógicos solicitados por você e preencher os campos do SIAP sob seu comando.
          </p>

          <h2 className="font-display pt-2 text-xl font-semibold text-foreground">3. Compartilhamento e terceiros</h2>
          <p>
            O Educa-IA <strong className="text-foreground">não vende, não aluga e não comercializa</strong> dados de professores. O processamento de cobranças Pix e cartão ocorre diretamente no ambiente seguro do Asaas; requisições de geração pedagógica com IA são processadas exclusivamente para atender ao pedido do professor.
          </p>

          <h2 className="font-display pt-2 text-xl font-semibold text-foreground">4. Segurança e armazenamento local</h2>
          <p>
            Toda comunicação com o servidor ocorre via HTTPS. Preferências locais, sessão do SIAP e credenciais opcionais salvas no aplicativo desktop são protegidas com criptografia nativa do Windows (DPAPI), podendo ser removidas a qualquer momento pelo próprio usuário no painel da conta.
          </p>

          <h2 className="font-display pt-2 text-xl font-semibold text-foreground">5. Contato</h2>
          <p>
            Dúvidas sobre privacidade ou suporte podem ser enviadas diretamente pelo chat de atendimento em{" "}
            <a className="font-medium text-primary underline" href="https://educaia.site">educaia.site</a>.
          </p>
        </section>
      </main>
    </div>
  );
}

export default Privacy;
