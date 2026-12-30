import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, CheckCircle2, CreditCard, Download, Loader2, QrCode, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { formatBrazilianMobilePhone } from "@/lib/phoneFormat";
import { buildCheckoutPayload } from "@/lib/checkoutPayload";
import { clearCheckoutReturn, readCheckoutReturn, storeCheckoutReturn, type CheckoutReturnContext } from "@/lib/checkoutReturn";

type Status = "form" | "loading";

export default function Checkout() {
  const { data: product } = trpc.commerce.productInfo.useQuery();
  const createCheckout = trpc.commerce.createCheckout.useMutation();

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [addressNumber, setAddressNumber] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [province, setProvince] = useState("");
  const returnSearch = new URLSearchParams(window.location.search);
  const initialPlan = returnSearch.get("plan") === "annual" ? "annual" : "semester";
  const [planType, setPlanType] = useState<"semester" | "annual">(initialPlan);
  const [paymentMethod, setPaymentMethod] = useState<"PIX" | "CREDIT_CARD">("PIX");
  const [status, setStatus] = useState<Status>("form");
  const paymentResult = returnSearch.get("payment");
  const returnToken = returnSearch.get("return");
  const [checkoutReturn, setCheckoutReturn] = useState<CheckoutReturnContext | null>(() => readCheckoutReturn(window.sessionStorage));
  const shouldCheckActivation = paymentResult === "success" && Boolean(returnToken || checkoutReturn);
  const activationStatus = trpc.commerce.checkoutActivationStatus.useQuery(
    returnToken
      ? { returnToken }
      : {
          checkoutId: checkoutReturn?.checkoutId ?? "retorno-pendente",
          licenseId: checkoutReturn?.licenseId ?? 1,
          email: checkoutReturn?.email ?? "retorno@educaia.local",
        },
    {
      enabled: shouldCheckActivation,
      refetchInterval: (query) => query.state.data?.active ? false : 3_000,
    },
  );

  useEffect(() => {
    if (paymentResult !== "cancelled" && paymentResult !== "expired") return;
    clearCheckoutReturn(window.sessionStorage);
    setCheckoutReturn(null);
  }, [paymentResult]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cpfDigits = cpf.replace(/\D/g, "");
    const phoneDigits = phoneNumber.replace(/\D/g, "");
    const postalCodeDigits = postalCode.replace(/\D/g, "");
    if (!email || !name || cpfDigits.length < 11 || phoneDigits.length !== 11 || !address.trim() || !addressNumber.trim() || postalCodeDigits.length !== 8 || !province.trim()) {
      toast.error("Informe um celular com DDD, nome, CPF e endereço completo para gerar a cobrança segura.");
      return;
    }
    setStatus("loading");
    try {
      const effectivePlan: "semester" | "annual" =
        planType === "annual" && Number(product?.annualEnabled ?? 1) === 1 ? "annual" : "semester";
      const result = await createCheckout.mutateAsync(buildCheckoutPayload({
        email,
        name,
        cpfCnpj: cpf,
        phoneNumber,
        address,
        addressNumber,
        postalCode,
        province,
        paymentMethod,
        planType: effectivePlan,
      }));
      if (!result.checkoutUrl) throw new Error("O link de pagamento seguro não foi disponibilizado.");
      storeCheckoutReturn(window.sessionStorage, {
        checkoutId: result.checkoutId,
        licenseId: result.licenseId,
        email: email.trim().toLowerCase(),
      });
      toast.info(`Você será direcionado para o pagamento seguro via ${paymentMethod === "PIX" ? "Pix" : "cartão"}.`);
      window.location.assign(result.checkoutUrl);
    } catch (err) {
      setStatus("form");
      toast.error((err as Error).message);
    }
  };

  if (!product) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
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

      <main className="container mx-auto w-full max-w-xl flex-1 py-10">
        {status === "form" && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <p className="font-code text-xs font-medium uppercase tracking-[0.14em] text-primary">
                Ativação da licença
              </p>
              <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-foreground">
                Finalizar compra
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Informe o e-mail que você usará no aplicativo Educa-IA. A licença é liberada
                automaticamente após a confirmação do pagamento.
              </p>
            </div>

            {paymentResult === "success" && activationStatus.data?.active && (
              <div role="status" className="rounded-xl border border-primary/35 bg-accent/60 p-4 text-sm text-foreground space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <p>
                    <strong>Pagamento confirmado e licença ativa.</strong> O acesso já está liberado para{" "}
                    <strong>{activationStatus.data.email ?? checkoutReturn?.email}</strong>. Baixe e instale o
                    aplicativo Educa-IA no seu Windows e informe este e-mail para começar.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a href="/baixar">
                    <Button type="button" className="gap-2 bg-emerald-600 text-white hover:bg-emerald-500">
                      <Download className="h-4 w-4" />
                      Baixar para Windows (.exe)
                    </Button>
                  </a>
                  <a href="/baixar-mac">
                    <Button type="button" variant="outline" className="gap-2">
                      <Download className="h-4 w-4" />
                      Mac M1–M4 (.zip)
                    </Button>
                  </a>
                  <a href="/baixar-mac-intel">
                    <Button type="button" variant="ghost" size="sm" className="gap-1.5">
                      <Download className="h-3.5 w-3.5" />
                      Mac Intel
                    </Button>
                  </a>
                </div>
              </div>
            )}

            {paymentResult === "success" && !activationStatus.data?.active && (
              <div role="status" className="rounded-xl border border-primary/30 bg-accent/50 p-4 text-sm text-foreground space-y-3">
                <div className="flex items-start gap-2.5">
                  <Loader2 className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-primary" />
                  <p>
                    <strong>Pagamento concluído.</strong> Estamos confirmando a ativação da licença
                    com o Asaas. Esta página atualiza sozinha assim que a confirmação chegar — você já pode baixar o aplicativo enquanto isso.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a href="/baixar">
                    <Button type="button" variant="outline" className="gap-2">
                      <Download className="h-4 w-4" />
                      Baixar para Windows (.exe)
                    </Button>
                  </a>
                  <a href="/baixar-mac">
                    <Button type="button" variant="outline" className="gap-2">
                      <Download className="h-4 w-4" />
                      Mac M1–M4 (.zip)
                    </Button>
                  </a>
                  <a href="/baixar-mac-intel">
                    <Button type="button" variant="ghost" size="sm" className="gap-1.5">
                      <Download className="h-3.5 w-3.5" />
                      Mac Intel
                    </Button>
                  </a>
                </div>
              </div>
            )}

            {paymentResult === "cancelled" && (
              <div role="status" className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-foreground">
                O pagamento foi cancelado. Você pode escolher uma forma de pagamento e tentar novamente quando quiser.
              </div>
            )}

            {paymentResult === "expired" && (
              <div role="status" className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-foreground">
                Este link de pagamento expirou. Preencha seus dados e gere um novo link seguro.
              </div>
            )}

            <div className="space-y-4 rounded-xl border border-border bg-white p-6">
              <div className="space-y-1.5">
                <Label htmlFor="name">Nome completo</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Seu nome completo" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">E-mail da licença</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="voce@escola.com.br" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="cpf">CPF *</Label>
                  <Input
                    id="cpf"
                    value={cpf}
                    onChange={(e) => setCpf(e.target.value)}
                    placeholder="000.000.000-00"
                    maxLength={14}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Celular com DDD *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(formatBrazilianMobilePhone(e.target.value))}
                    placeholder="(62) 99999-9999"
                    maxLength={16}
                    required
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="address">Rua / avenida *</Label>
                <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Ex.: Avenida Central" maxLength={160} required />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="address-number">Número *</Label>
                  <Input id="address-number" value={addressNumber} onChange={(e) => setAddressNumber(e.target.value)} placeholder="Ex.: 123 ou s/n" maxLength={20} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="postal-code">CEP *</Label>
                  <Input id="postal-code" inputMode="numeric" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="00000-000" maxLength={9} required />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="province">Bairro *</Label>
                <Input id="province" value={province} onChange={(e) => setProvince(e.target.value)} placeholder="Ex.: Setor Central" maxLength={120} required />
                <p className="text-xs text-muted-foreground">
                  Dados exigidos pelo Asaas para emissão da cobrança. O Educa-IA não recebe nem armazena dados do cartão.
                </p>
              </div>
            </div>

            {Number(product.annualEnabled ?? 1) === 1 && (
              <fieldset className="space-y-3 rounded-xl border border-border bg-white p-6">
                <legend className="px-1 text-sm font-semibold text-foreground">Escolha o plano</legend>
                <RadioGroup
                  value={planType}
                  onValueChange={(value) => setPlanType(value as "semester" | "annual")}
                  className="grid gap-3 sm:grid-cols-2"
                >
                  <label
                    htmlFor="plan-semester"
                    className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                      planType === "semester"
                        ? "border-[#0b1221] bg-secondary/70"
                        : "border-border bg-white hover:border-foreground/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-code text-xs font-bold uppercase text-primary">Semestral</span>
                      <RadioGroupItem id="plan-semester" value="semester" aria-label="Plano semestral" />
                    </div>
                    <span className="mt-2 block font-display text-2xl font-extrabold text-foreground">
                      R$ {(product.priceCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">Válido até 30/06 ou 31/12.</span>
                  </label>

                  <label
                    htmlFor="plan-annual"
                    className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                      planType === "annual"
                        ? "border-[#0b1221] bg-secondary/70"
                        : "border-border bg-white hover:border-foreground/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-code text-xs font-bold uppercase text-emerald-700">Anual · 12 meses</span>
                      <RadioGroupItem id="plan-annual" value="annual" aria-label="Plano anual" />
                    </div>
                    <span className="mt-2 block font-display text-2xl font-extrabold text-foreground">
                      R$ {((product.annualPriceCents ?? 24990) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">12 meses corridos de acesso.</span>
                  </label>
                </RadioGroup>
              </fieldset>
            )}

            <fieldset className="space-y-3 rounded-xl border border-border bg-white p-6">
              <legend className="px-1 text-sm font-semibold text-foreground">Forma de pagamento</legend>
              <RadioGroup
                value={paymentMethod}
                onValueChange={(value) => setPaymentMethod(value as "PIX" | "CREDIT_CARD")}
                className="grid gap-3 sm:grid-cols-2"
              >
                <label
                  htmlFor="payment-pix"
                  className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                    paymentMethod === "PIX"
                      ? "border-[#0b1221] bg-secondary/70"
                      : "border-border bg-white hover:border-foreground/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <QrCode className="h-5 w-5 text-primary" />
                    <RadioGroupItem id="payment-pix" value="PIX" aria-label="Pagar por Pix" />
                  </div>
                  <span className="mt-2 block font-semibold">Pix</span>
                  <span className="mt-1 block text-xs text-muted-foreground">QR Code e código copia e cola.</span>
                </label>

                <label
                  htmlFor="payment-card"
                  className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                    paymentMethod === "CREDIT_CARD"
                      ? "border-[#0b1221] bg-secondary/70"
                      : "border-border bg-white hover:border-foreground/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <CreditCard className="h-5 w-5 text-primary" />
                    <RadioGroupItem id="payment-card" value="CREDIT_CARD" aria-label="Pagar por cartão de crédito" />
                  </div>
                  <span className="mt-2 block font-semibold">Cartão de crédito</span>
                  <span className="mt-1 block text-xs text-muted-foreground">Dados informados somente no Asaas.</span>
                </label>
              </RadioGroup>
            </fieldset>

            <div className="flex items-center justify-between rounded-xl border border-[#0b1221] bg-[#0b1221] p-5 text-white">
              <div>
                <p className="font-code text-xs uppercase tracking-wider text-emerald-400">
                  Educa-IA · {planType === "annual" && Number(product.annualEnabled ?? 1) === 1 ? "Plano anual (12 meses)" : "Plano semestral"}
                </p>
                <p className="font-display mt-1 text-3xl font-semibold">
                  R$ {(
                    (planType === "annual" && Number(product.annualEnabled ?? 1) === 1
                      ? (product.annualPriceCents ?? 24990)
                      : product.priceCents) / 100
                  ).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </p>
              </div>
              <ShieldCheck className="h-8 w-8 text-emerald-400/80" />
            </div>

            <p className="-mt-2 text-center text-xs text-muted-foreground">
              {planType === "annual" && Number(product.annualEnabled ?? 1) === 1
                ? "Plano anual: 12 meses corridos de acesso a partir da confirmação do pagamento."
                : "A validade termina em 30/06 ou 31/12, conforme o semestre de confirmação do pagamento."}
            </p>

            <Button
              type="submit"
              size="lg"
              className="h-auto w-full rounded-lg bg-[#0b7a63] py-3.5 text-sm font-semibold text-white hover:bg-[#096451]"
              disabled={createCheckout.isPending}
            >
              {createCheckout.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {paymentMethod === "PIX" ? "Continuar com Pix" : "Continuar com cartão"}
            </Button>
          </form>
        )}

        {status === "loading" && (
          <div className="flex flex-col items-center gap-4 py-24">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Preparando seu pagamento seguro...</p>
          </div>
        )}
      </main>
    </div>
  );
}
