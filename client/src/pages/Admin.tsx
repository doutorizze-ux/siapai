import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowDown, ArrowUp, Calendar, CheckCircle2, Copy, Download, Edit2, Eye, EyeOff, Laptop, Loader2, Plus, RefreshCw, RotateCcw, ShieldCheck, Trash2, ToggleLeft, ToggleRight, Unlock, Upload, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { SupportInbox } from "@/components/SupportInbox";

function useAdminAccess() {
  const { user, loading, isAuthenticated } = useAuth();
  const ready = isAuthenticated && !loading && user?.role === "admin";
  return { ready, user, loading, isAuthenticated };
}

function LocalAdminForm({ onLoggedIn }: { onLoggedIn: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const login = trpc.auth.localLogin.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (login.isPending) return;
    try {
      await login.mutateAsync({ email, password });
      onLoggedIn();
    } catch (err) {
      login.reset();
      setError((err as Error).message || "Não foi possível entrar.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-3 text-left">
      <div className="space-y-1.5">
        <Label htmlFor="admin-email">E-mail do administrador</Label>
        <Input id="admin-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@educaia.site" required autoComplete="username" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="admin-password">Senha</Label>
        <Input id="admin-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={login.isPending}>
        {login.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        Entrar
      </Button>
    </form>
  );
}

export default function Admin() {
  const { ready, user, loading, isAuthenticated } = useAdminAccess();
  const utils = trpc.useUtils();

  useEffect(() => {
    document.title = "Educa-IA Admin — Suporte e Licenças";
    const manifestLink = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (manifestLink && manifestLink.getAttribute("href") !== "/educaia-admin.webmanifest") {
      manifestLink.setAttribute("href", "/educaia-admin.webmanifest");
    }
  }, []);

  const handleLocalLoggedIn = () => {
    utils.auth.me.invalidate();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  if (!isAuthenticated || !ready) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
        <ShieldCheck className="h-10 w-10 text-primary" />
        <h1 className="text-xl font-bold">Acesso restrito</h1>
        <p className="text-sm text-muted-foreground max-w-sm">
          Esta área é exclusiva do administrador. Faça login com a conta de admin para gerenciar licenças e o preço do plano.
        </p>
        <LocalAdminForm onLoggedIn={handleLocalLoggedIn} />
        <div className="flex items-center gap-3 text-xs text-muted-foreground w-full max-w-sm">
          <span className="flex-1 h-px bg-border" />
          ou
          <span className="flex-1 h-px bg-border" />
        </div>
        <Button variant="outline" onClick={() => startLogin()}>Fazer login com conta Manus</Button>
        <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
          Voltar ao início
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="border-b bg-background/85 backdrop-blur sticky top-0 z-40">
        <div className="container flex h-14 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-extrabold text-primary">
            <img src="/images/educaia-logo.png" alt="" className="h-7 w-7 rounded-lg" />
            Educa-IA · Admin
          </Link>
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            Ver site
          </Link>
        </div>
      </header>
      <main className="container py-8 space-y-8 max-w-5xl mx-auto">
        <SupportInbox />
        <PriceManager />
        <DesktopUpdateManager />
        <TutorialManager />
        <LicenseManager />
      </main>
    </div>
  );
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || "");
      const idx = res.indexOf(",");
      resolve(idx >= 0 ? res.slice(idx + 1) : res);
    };
    reader.onerror = () => reject(new Error("Falha ao ler arquivo no navegador."));
    reader.readAsDataURL(file);
  });
}

function formatFileSize(bytes: number): string {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function DesktopUpdateManager() {
  const { data, isLoading, refetch } = trpc.admin.listDesktopVaultReleases.useQuery();
  const { data: settings, refetch: refetchSettings } = trpc.admin.getProductSettings.useQuery();
  const updateSettings = trpc.admin.updateProductSettings.useMutation();
  const publish = trpc.admin.publishDesktopVault.useMutation();
  const activate = trpc.admin.activateDesktopVault.useMutation();
  const remove = trpc.admin.deleteDesktopVault.useMutation();

  const [installerVersion, setInstallerVersion] = useState("");
  const [installerUrl, setInstallerUrl] = useState("");
  const [macInstallerUrl, setMacInstallerUrl] = useState("");
  const [manifestText, setManifestText] = useState("");
  const [manifestFileName, setManifestFileName] = useState("");
  const [detectedVersion, setDetectedVersion] = useState<string | null>(null);
  const [manifestError, setManifestError] = useState<string | null>(null);
  const [vaultFile, setVaultFile] = useState<File | null>(null);
  const [notes, setNotes] = useState("");
  const [fileInputKey, setFileInputKey] = useState(0);

  useEffect(() => {
    if (settings) {
      setInstallerVersion(settings.desktopInstallerVersion || "1.3.0");
      setInstallerUrl(settings.desktopInstallerUrl || "");
      setMacInstallerUrl(settings.desktopMacInstallerUrl || "");
    }
  }, [settings]);

  const handleSaveInstaller = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings.mutateAsync({
        desktopInstallerVersion: installerVersion.trim() || "1.3.0",
        desktopInstallerUrl: installerUrl.trim(),
        ...(macInstallerUrl.trim() ? { desktopMacInstallerUrl: macInstallerUrl.trim() } : {}),
      });
      toast.success("Links dos instaladores Windows e Mac atualizados!");
      refetchSettings();
    } catch (err) {
      toast.error((err as Error).message || "Não foi possível salvar os links dos instaladores.");
    }
  };

  const handleManifestChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setManifestError(null);
    setDetectedVersion(null);
    if (!file) {
      setManifestText("");
      setManifestFileName("");
      return;
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { version?: string; sha256?: string; signature?: string };
      if (!parsed.version || !parsed.sha256 || !parsed.signature) {
        setManifestError("Manifesto incompleto: precisa conter version, sha256 e signature.");
        setManifestText("");
        setManifestFileName(file.name);
        return;
      }
      setManifestText(text);
      setManifestFileName(file.name);
      setDetectedVersion(String(parsed.version));
    } catch {
      setManifestError("O arquivo selecionado não é um JSON válido.");
      setManifestText("");
      setManifestFileName(file.name);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manifestText || !vaultFile) {
      toast.error("Selecione os dois arquivos: vault-manifest.json e vault.bin.");
      return;
    }
    try {
      const vaultBase64 = await readFileAsBase64(vaultFile);
      const created = await publish.mutateAsync({
        manifestJson: manifestText,
        vaultBase64,
        notes: notes.trim() || undefined,
      });
      toast.success(`Atualização v${created.version} publicada! Todos os professores receberão automaticamente.`);
      setManifestText("");
      setManifestFileName("");
      setDetectedVersion(null);
      setManifestError(null);
      setVaultFile(null);
      setNotes("");
      setFileInputKey((k) => k + 1);
      refetch();
    } catch (err) {
      toast.error((err as Error).message || "Não foi possível publicar a atualização.");
    }
  };

  const handleActivate = async (id: number, version: string) => {
    try {
      await activate.mutateAsync({ id });
      toast.success(`Versão v${version} ativada para os professores!`);
      refetch();
    } catch (err) {
      toast.error((err as Error).message || "Erro ao ativar versão.");
    }
  };

  const handleDelete = async (id: number, version: string) => {
    if (!confirm(`Remover o pacote v${version} do histórico?`)) return;
    try {
      await remove.mutateAsync({ id });
      toast.success(`Versão v${version} removida.`);
      refetch();
    } catch (err) {
      toast.error((err as Error).message || "Erro ao remover versão.");
    }
  };

  const active = data?.active;
  const releases = data?.releases ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            Atualizações do App Desktop (Educa-IA)
          </CardTitle>
          <CardDescription>
            Suba aqui os arquivos <code className="text-xs">vault-manifest.json</code> e <code className="text-xs">vault.bin</code> para atualizar os professores automaticamente, sem reinstalar o programa.
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isLoading}>
          <RefreshCw className="h-4 w-4" />
          Atualizar
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSaveInstaller} className="rounded-xl border bg-secondary/20 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold flex items-center gap-1.5">
                <Download className="h-4 w-4 text-primary" />
                Instaladores Windows (.exe) e Mac (.zip) — Links fixos
              </h4>
              <p className="text-xs text-muted-foreground">
                Windows: <code className="font-mono font-semibold text-foreground">/baixar</code> · Mac (M1–M4 e Intel): <code className="font-mono font-semibold text-foreground">/baixar-mac</code>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/baixar`);
                  toast.success("Link Windows (/baixar) copiado!");
                }}
              >
                <Copy className="h-3.5 w-3.5" />
                Copiar /baixar
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/baixar-mac`);
                  toast.success("Link Mac (/baixar-mac) copiado!");
                }}
              >
                <Copy className="h-3.5 w-3.5" />
                Copiar /baixar-mac
              </Button>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-4">
            <div className="space-y-1">
              <Label htmlFor="inst-ver" className="text-xs">Versão</Label>
              <Input
                id="inst-ver"
                value={installerVersion}
                onChange={(e) => setInstallerVersion(e.target.value)}
                placeholder="1.3.0"
                required
              />
            </div>
            <div className="space-y-1 md:col-span-3">
              <Label htmlFor="inst-url" className="text-xs">URL direta Windows (.exe)</Label>
              <Input
                id="inst-url"
                type="url"
                value={installerUrl}
                onChange={(e) => setInstallerUrl(e.target.value)}
                placeholder="https://github.com/doutorizze-ux/siapai/releases/download/v1.3.0/Educa-IA-Setup-1.3.0.exe"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="inst-mac-url" className="text-xs">URL direta Mac Apple Silicon M1–M4 (.zip — Intel disponível em /baixar-mac-intel)</Label>
            <Input
              id="inst-mac-url"
              type="url"
              value={macInstallerUrl}
              onChange={(e) => setMacInstallerUrl(e.target.value)}
              placeholder="https://github.com/doutorizze-ux/siapai/releases/download/v1.3.0/Educa-IA-1.3.0-Mac-AppleSilicon.zip"
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" size="sm" variant="secondary" disabled={updateSettings.isPending}>
              {updateSettings.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Salvar links dos instaladores
            </Button>
          </div>
        </form>

        <div className="rounded-xl border bg-muted/40 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
              Versão ativa agora para todos os professores
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xl font-bold font-mono">
                {active?.version ? `v${active.version}` : "Nenhuma publicada"}
              </span>
              {active?.source === "admin" && (
                <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white">
                  <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                  Publicado pelo Admin
                </Badge>
              )}
              {active?.source === "builtin" && (
                <Badge variant="secondary">Pacote padrão do servidor</Badge>
              )}
              {active?.sizeBytes ? (
                <span className="text-xs text-muted-foreground">({formatFileSize(active.sizeBytes)})</span>
              ) : null}
            </div>
            {active?.notes && <p className="text-xs text-muted-foreground">{active.notes}</p>}
            {active?.sha256 && (
              <p className="text-[11px] font-mono text-muted-foreground">
                SHA-256: {active.sha256.slice(0, 16)}…{active.sha256.slice(-8)}
              </p>
            )}
          </div>
          <div className="text-xs text-muted-foreground max-w-xs">
            Para gerar novos arquivos no PC de desenvolvimento, rode <code className="px-1.5 py-0.5 rounded bg-muted font-mono">npm.cmd run build:protected</code> em <code className="font-mono">educa-ia-desktop</code> e envie os 2 arquivos da pasta <code className="font-mono">dist/</code>.
          </div>
        </div>

        <form onSubmit={handlePublish} className="grid gap-4 rounded-xl border p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="vault-manifest-file">1. Arquivo vault-manifest.json</Label>
              <Input
                key={`manifest-${fileInputKey}`}
                id="vault-manifest-file"
                type="file"
                accept=".json,application/json"
                onChange={handleManifestChange}
              />
              {detectedVersion && (
                <p className="text-xs font-medium text-emerald-600">
                  Versão detectada: v{detectedVersion} ({manifestFileName})
                </p>
              )}
              {manifestError && <p className="text-xs text-destructive">{manifestError}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="vault-bin-file">2. Arquivo vault.bin (cofre assinado)</Label>
              <Input
                key={`bin-${fileInputKey}`}
                id="vault-bin-file"
                type="file"
                accept=".bin,application/octet-stream"
                onChange={(e) => setVaultFile(e.target.files?.[0] ?? null)}
              />
              {vaultFile && (
                <p className="text-xs text-muted-foreground">
                  Selecionado: {vaultFile.name} ({formatFileSize(vaultFile.size)})
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="vault-notes">Notas da atualização (opcional)</Label>
            <Input
              id="vault-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: Melhoria no planejamento com Revisa Goiás e correção de botão no SIAP"
              maxLength={500}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              O servidor valida automaticamente o cabeçalho <code className="font-mono">EDUCAIA1</code> e o <code className="font-mono">SHA-256</code> antes de liberar aos professores.
            </p>
            <Button type="submit" disabled={publish.isPending || !manifestText || !vaultFile}>
              {publish.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {publish.isPending ? "Publicando..." : "Publicar atualização agora"}
            </Button>
          </div>
        </form>

        {releases.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold">Histórico de atualizações enviadas pelo Admin</h4>
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Versão</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tamanho</TableHead>
                    <TableHead>Notas</TableHead>
                    <TableHead>Enviado em</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {releases.map((rel) => (
                    <TableRow key={rel.id}>
                      <TableCell className="font-mono font-semibold">v{rel.version}</TableCell>
                      <TableCell>
                        {rel.isActive ? (
                          <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white">Ativa</Badge>
                        ) : (
                          <Badge variant="outline">Inativa</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatFileSize(rel.sizeBytes)}</TableCell>
                      <TableCell className="text-xs max-w-[260px] truncate" title={rel.notes ?? ""}>
                        {rel.notes || "—"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(rel.createdAt).toLocaleString("pt-BR")}
                      </TableCell>
                      <TableCell className="text-right space-x-1 whitespace-nowrap">
                        {!rel.isActive && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleActivate(rel.id, rel.version)}
                            disabled={activate.isPending}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Ativar
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(rel.id, rel.version)}
                          disabled={remove.isPending}
                          title="Excluir do histórico"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function PriceManager() {
  const { data: settings, refetch } = trpc.admin.getProductSettings.useQuery();
  const update = trpc.admin.updateProductSettings.useMutation();
  const utils = trpc.useUtils();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [annualEnabled, setAnnualEnabled] = useState(true);
  const [annualPrice, setAnnualPrice] = useState("");
  const [annualDescription, setAnnualDescription] = useState("");

  const openEdit = () => {
    if (settings) {
      setName(settings.name);
      setPrice(String(settings.priceCents / 100));
      setDescription(settings.description ?? "");
      setAnnualEnabled(Number(settings.annualEnabled ?? 1) === 1);
      setAnnualPrice(String((settings.annualPriceCents ?? 24990) / 100));
      setAnnualDescription(settings.annualDescription ?? "");
      setOpen(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cents = Math.round(parseFloat(price.replace(",", ".")) * 100);
    const annualCents = Math.round(parseFloat(annualPrice.replace(",", ".")) * 100);
    if (!name || isNaN(cents) || cents <= 0) {
      toast.error("Informe um valor válido para o plano semestral.");
      return;
    }
    if (annualEnabled && (isNaN(annualCents) || annualCents <= 0)) {
      toast.error("Informe um valor válido para o plano anual.");
      return;
    }
    try {
      await update.mutateAsync({
        name,
        priceCents: cents,
        description,
        annualEnabled: annualEnabled ? 1 : 0,
        ...(annualCents > 0 ? { annualPriceCents: annualCents } : {}),
        annualDescription,
      });
      utils.admin.getProductSettings.invalidate();
      utils.commerce.productInfo.invalidate();
      refetch();
      setOpen(false);
      toast.success("Planos semestral e anual atualizados.");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Preços dos planos (Semestral e Anual)</CardTitle>
          <CardDescription>Alteração refletida automaticamente na landing page e no checkout.</CardDescription>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={openEdit}>
              <Edit2 className="h-3.5 w-3.5" /> Editar planos
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Editar planos (Semestral e Anual)</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-3 rounded-xl border p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">Plano Semestral</p>
                <div className="space-y-1.5">
                  <Label htmlFor="pname">Nome do produto</Label>
                  <Input id="pname" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Educa-IA" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pprice">Preço Semestral (R$)</Label>
                  <Input id="pprice" type="number" step="0.01" min="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pdesc">Descrição comercial (Semestral)</Label>
                  <Textarea id="pdesc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={2000} placeholder="Ex.: Acesso ao Educa-IA até o fim do semestre (30/06 ou 31/12). Pagamento único, sem mensalidade." />
                </div>
              </div>

              <div className="space-y-3 rounded-xl border p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Plano Anual (12 meses)</p>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={annualEnabled}
                      onChange={(e) => setAnnualEnabled(e.target.checked)}
                      className="h-4 w-4 accent-emerald-600"
                    />
                    Exibir no site
                  </label>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="aprice">Preço Anual (R$)</Label>
                  <Input
                    id="aprice"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={annualPrice}
                    onChange={(e) => setAnnualPrice(e.target.value)}
                    disabled={!annualEnabled}
                    required={annualEnabled}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="adesc">Descrição comercial (Anual)</Label>
                  <Textarea
                    id="adesc"
                    value={annualDescription}
                    onChange={(e) => setAnnualDescription(e.target.value)}
                    disabled={!annualEnabled}
                    rows={3}
                    maxLength={2000}
                    placeholder="Ex.: Acesso completo ao Educa-IA por 12 meses corridos, sem mensalidade."
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={update.isPending}>
                {update.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Salvar alterações
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {settings ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 text-sm">
              <div>
                <span className="text-muted-foreground">Produto: </span>
                <span className="font-semibold">{settings.name}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Modo de pagamento: </span>
                <span className="font-semibold">{settings.asaasMode === "sandbox" ? "Sandbox (teste)" : "Produção"}</span>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border bg-secondary/30 p-4 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">Plano Semestral</p>
                  <Badge variant="default">Ativo</Badge>
                </div>
                <p className="mt-2 text-2xl font-bold">
                  R$ {(settings.priceCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </p>
                <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
                  {settings.description || "Nenhuma descrição cadastrada."}
                </p>
              </div>

              <div className="rounded-xl border bg-secondary/30 p-4 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">Plano Anual (12 meses)</p>
                  <Badge variant={Number(settings.annualEnabled ?? 1) === 1 ? "default" : "secondary"}>
                    {Number(settings.annualEnabled ?? 1) === 1 ? "Ativo no site" : "Oculto"}
                  </Badge>
                </div>
                <p className="mt-2 text-2xl font-bold">
                  R$ {((settings.annualPriceCents ?? 24990) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </p>
                <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
                  {settings.annualDescription || "Acesso completo por 12 meses a partir da confirmação do pagamento."}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Carregando...</p>
        )}
      </CardContent>
    </Card>
  );
}

function LicenseManager() {
  const { data: licenses, refetch } = trpc.admin.listLicenses.useQuery();
  const create = trpc.admin.createLicense.useMutation();
  const toggle = trpc.admin.toggleLicense.useMutation();
  const remove = trpc.admin.deleteLicense.useMutation();
  const resetBinding = trpc.admin.resetLicenseBinding.useMutation();
  const updateExpiry = trpc.admin.updateLicenseExpiry.useMutation();
  const utils = trpc.useUtils();
  const invalidate = async () => {
    await utils.admin.listLicenses.invalidate();
    refetch();
  };

  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [planType, setPlanType] = useState<"semester" | "annual">("semester");
  const [editingExpiry, setEditingExpiry] = useState<{ id: number; email: string; date: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await create.mutateAsync({ email, planType });
      if (res.code) {
        await navigator.clipboard.writeText(res.code);
        toast.success(`Licença criada! Código ${res.code} copiado.`);
      } else {
        toast.success("Licença criada.");
      }
      await invalidate();
      setOpen(false);
      setEmail("");
      setPlanType("semester");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const copyCode = async (code: string) => {
    await navigator.clipboard.writeText(code);
    toast.success("Código copiado!");
  };

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Licenças</CardTitle>
          <CardDescription>Gerencie as licenças de acesso dos clientes.</CardDescription>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Criar licença
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar licença</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="lemail">E-mail do cliente</Label>
                <Input id="lemail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="cliente@exemplo.com" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lplan">Tipo de plano</Label>
                <select
                  id="lplan"
                  value={planType}
                  onChange={(e) => setPlanType(e.target.value as "semester" | "annual")}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="semester">Plano Semestral (até 30/06 ou 31/12)</option>
                  <option value="annual">Plano Anual (12 meses corridos)</option>
                </select>
              </div>
              <p className="rounded-lg bg-secondary p-3 text-sm text-muted-foreground">
                {planType === "annual"
                  ? "A licença anual terá validade de 12 meses corridos a partir de hoje."
                  : "A licença semestral seguirá a validade do semestre-calendário atual: até 30/06 ou 31/12."}
              </p>
              <Button type="submit" className="w-full" disabled={create.isPending}>
                {create.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Gerar licença
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {!licenses || licenses.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">Nenhuma licença criada ainda.</p>
        ) : (
          <div className="overflow-x-auto -mx-5 px-5">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Código</TableHead>
                  <TableHead>Vínculo (1 PC / SIAP)</TableHead>
                  <TableHead>Expira em</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {licenses.map((l) => {
                  const hasBinding = Boolean(l.boundDeviceSeed || l.boundSiapName);
                  return (
                  <TableRow key={l.id}>
                    <TableCell className="font-medium">{l.email}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5 text-xs">
                        {l.code}
                        <button onClick={() => copyCode(l.code)} className="text-muted-foreground hover:text-foreground" aria-label="Copiar código">
                          <Copy className="h-3 w-3" />
                        </button>
                      </span>
                    </TableCell>
                    <TableCell>
                      {hasBinding ? (
                        <div className="space-y-0.5">
                          <Badge variant="outline" className="gap-1 text-[11px] border-emerald-500/40 text-emerald-700">
                            <Laptop className="h-3 w-3" />
                            PC travado
                          </Badge>
                          {l.boundSiapName && (
                            <p className="text-[11px] text-muted-foreground max-w-[180px] truncate" title={l.boundSiapName}>
                              {l.boundSiapName}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">Livre (1º uso)</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {l.expiresAtBr || (l.expiresAt ? new Date(l.expiresAt).toLocaleDateString("pt-BR", { timeZone: "UTC" }) : "—")}
                    </TableCell>
                    <TableCell>
                      {l.isExpired ? (
                        <Badge variant="destructive">Expirada</Badge>
                      ) : l.effectiveActive ? (
                        <Badge variant="default">Ativa</Badge>
                      ) : (
                        <Badge variant="secondary">Inativa</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        {hasBinding && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1 text-xs"
                            title="Liberar vínculo de PC e titular para o professor entrar em outro computador"
                            onClick={async () => {
                              if (confirm(`Liberar o computador vinculado à licença de ${l.email}? O professor poderá ativar em outro PC.`)) {
                                await resetBinding.mutateAsync({ id: l.id });
                                toast.success(`PC liberado para ${l.email}.`);
                                await invalidate();
                              }
                            }}
                            disabled={resetBinding.isPending}>
                            <Unlock className="h-3.5 w-3.5" />
                            Liberar PC
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Alterar data de validade / renovar"
                          onClick={() => setEditingExpiry({ id: l.id, email: l.email, date: l.expiresAtIso || "" })}>
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title={l.effectiveActive ? "Desativar" : "Ativar"}
                          onClick={async () => {
                            if (l.isExpired && !l.effectiveActive) {
                              toast.error("Esta licença está vencida. Clique no ícone de calendário para estender a data de validade.");
                              setEditingExpiry({ id: l.id, email: l.email, date: l.expiresAtIso || "" });
                              return;
                            }
                            await toggle.mutateAsync({ id: l.id, active: l.active ? 0 : 1 });
                            await invalidate();
                          }}
                          disabled={toggle.isPending}>
                          {l.effectiveActive ? <ToggleRight className="h-5 w-5 text-primary" /> : <ToggleLeft className="h-5 w-5 text-muted-foreground" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Excluir"
                          onClick={async () => {
                            if (confirm(`Excluir a licença de ${l.email}?`)) {
                              await remove.mutateAsync({ id: l.id });
                              await invalidate();
                            }
                          }}
                          disabled={remove.isPending}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                        <Button variant="ghost" size="icon" title="Atualizar" onClick={() => refetch()}>
                          <RefreshCw className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
        <Dialog open={Boolean(editingExpiry)} onOpenChange={(isOpen) => { if (!isOpen) setEditingExpiry(null); }}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Alterar validade da licença</DialogTitle>
            </DialogHeader>
            {editingExpiry && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await updateExpiry.mutateAsync({
                      id: editingExpiry.id,
                      expiresAt: editingExpiry.date,
                      activate: true,
                    });
                    toast.success(`Validade atualizada para ${editingExpiry.email}.`);
                    setEditingExpiry(null);
                    await invalidate();
                  } catch (err) {
                    toast.error((err as Error).message || "Não foi possível atualizar a validade.");
                  }
                }}
                className="space-y-4"
              >
                <p className="text-sm text-muted-foreground">
                  Cliente: <strong className="text-foreground">{editingExpiry.email}</strong>
                </p>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-expiry-date">Nova data de vencimento</Label>
                  <Input
                    id="edit-expiry-date"
                    type="date"
                    value={editingExpiry.date}
                    onChange={(e) => setEditingExpiry({ ...editingExpiry, date: e.target.value })}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Datas futuras reativam a licença automaticamente; datas passadas marcam como expirada.
                  </p>
                </div>
                <Button type="submit" className="w-full" disabled={updateExpiry.isPending}>
                  {updateExpiry.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Salvar validade
                </Button>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}

function TutorialManager() {
  const { data: tutorials, refetch } = trpc.admin.listTutorials.useQuery();
  const create = trpc.admin.createTutorial.useMutation();
  const update = trpc.admin.updateTutorial.useMutation();
  const remove = trpc.admin.deleteTutorial.useMutation();
  const utils = trpc.useUtils();

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [isPublished, setIsPublished] = useState(true);

  const invalidate = async () => {
    await utils.admin.listTutorials.invalidate();
    await utils.commerce.tutorials.invalidate();
    await refetch();
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setYoutubeUrl("");
    setDisplayOrder(String(tutorials?.length ?? 0));
    setIsPublished(true);
  };

  const openCreate = () => {
    resetForm();
    setOpen(true);
  };

  const openEdit = (tutorial: NonNullable<typeof tutorials>[number]) => {
    setEditingId(tutorial.id);
    setTitle(tutorial.title);
    setDescription(tutorial.description ?? "");
    setYoutubeUrl(tutorial.youtubeUrl);
    setDisplayOrder(String(tutorial.displayOrder));
    setIsPublished(tutorial.isPublished === 1);
    setOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload = { title, description: description || undefined, youtubeUrl, displayOrder: Math.max(0, parseInt(displayOrder, 10) || 0), isPublished: isPublished ? 1 : 0 } as const;
    try {
      if (editingId) {
        await update.mutateAsync({ id: editingId, ...payload });
        toast.success("Tutorial atualizado.");
      } else {
        await create.mutateAsync(payload);
        toast.success("Tutorial adicionado ao painel.");
      }
      await invalidate();
      setOpen(false);
      resetForm();
    } catch (error) {
      toast.error((error as Error).message || "Não foi possível salvar o tutorial.");
    }
  };

  const togglePublication = async (tutorial: NonNullable<typeof tutorials>[number]) => {
    try {
      await update.mutateAsync({ id: tutorial.id, isPublished: tutorial.isPublished ? 0 : 1 });
      await invalidate();
      toast.success(tutorial.isPublished ? "Tutorial ocultado do site." : "Tutorial publicado no site.");
    } catch (error) {
      toast.error((error as Error).message || "Não foi possível alterar a publicação.");
    }
  };

  const moveTutorial = async (tutorial: NonNullable<typeof tutorials>[number], direction: -1 | 1) => {
    const position = tutorials?.findIndex((item) => item.id === tutorial.id) ?? -1;
    const other = tutorials?.[position + direction];
    if (!other) return;
    try {
      await update.mutateAsync({ id: tutorial.id, displayOrder: other.displayOrder });
      await update.mutateAsync({ id: other.id, displayOrder: tutorial.displayOrder });
      await invalidate();
    } catch (error) {
      toast.error((error as Error).message || "Não foi possível alterar a ordem.");
    }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2"><Video className="h-5 w-5 text-primary" /> Tutoriais em vídeo</CardTitle>
          <CardDescription>Cadastre links do YouTube para exibi-los automaticamente na página pública do SiapAI.</CardDescription>
        </div>
        <Dialog open={open} onOpenChange={(nextOpen) => { setOpen(nextOpen); if (!nextOpen) resetForm(); }}>
          <Button size="sm" className="gap-1.5 shrink-0" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" /> Novo vídeo
          </Button>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader><DialogTitle>{editingId ? "Editar tutorial" : "Adicionar tutorial"}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5"><Label htmlFor="tutorial-title">Título</Label><Input id="tutorial-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ex.: Como instalar a extensão" required maxLength={180} /></div>
              <div className="space-y-1.5"><Label htmlFor="tutorial-url">Link do vídeo no YouTube</Label><Input id="tutorial-url" type="url" value={youtubeUrl} onChange={(event) => setYoutubeUrl(event.target.value)} placeholder="https://www.youtube.com/watch?v=..." required /><p className="text-xs text-muted-foreground">Aceita links padrão, curtos (youtu.be), Shorts e embeds do YouTube.</p></div>
              <div className="space-y-1.5"><Label htmlFor="tutorial-description">Descrição curta</Label><Textarea id="tutorial-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Explique o que o professor aprenderá neste vídeo." rows={3} maxLength={1200} /></div>
              <div className="grid grid-cols-2 gap-4"><div className="space-y-1.5"><Label htmlFor="tutorial-order">Ordem</Label><Input id="tutorial-order" type="number" min="0" value={displayOrder} onChange={(event) => setDisplayOrder(event.target.value)} required /></div><label className="flex cursor-pointer items-center gap-2 pt-6 text-sm font-medium"><input type="checkbox" checked={isPublished} onChange={(event) => setIsPublished(event.target.checked)} className="h-4 w-4 accent-primary" />Publicar agora</label></div>
              <Button type="submit" className="w-full" disabled={create.isPending || update.isPending}>{(create.isPending || update.isPending) && <Loader2 className="h-4 w-4 animate-spin" />}{editingId ? "Salvar alterações" : "Adicionar vídeo"}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {!tutorials ? <p className="py-6 text-center text-sm text-muted-foreground">Carregando tutoriais...</p> : tutorials.length === 0 ? <div className="rounded-2xl border border-dashed p-7 text-center"><Video className="mx-auto h-7 w-7 text-primary/70" /><p className="mt-3 font-semibold">Nenhum tutorial cadastrado ainda.</p><p className="mt-1 text-sm text-muted-foreground">Adicione os vídeos já publicados no YouTube. Você poderá editar, ocultar ou reorganizar quando quiser.</p></div> : <div className="space-y-3">{tutorials.map((tutorial, index) => <article key={tutorial.id} className="flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center"><img src={`https://i.ytimg.com/vi/${tutorial.youtubeVideoId}/hqdefault.jpg`} alt="" className="aspect-video w-full rounded-xl bg-secondary object-cover sm:w-40" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{tutorial.title}</h3><Badge variant={tutorial.isPublished ? "default" : "secondary"}>{tutorial.isPublished ? "Publicado" : "Oculto"}</Badge></div>{tutorial.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{tutorial.description}</p>}<p className="mt-2 truncate text-xs text-muted-foreground">Ordem {tutorial.displayOrder} · {tutorial.youtubeUrl}</p></div><div className="flex flex-wrap items-center gap-1 sm:justify-end"><Button variant="ghost" size="icon" title="Mover para cima" aria-label="Mover para cima" onClick={() => moveTutorial(tutorial, -1)} disabled={index === 0 || update.isPending}><ArrowUp className="h-4 w-4" /></Button><Button variant="ghost" size="icon" title="Mover para baixo" aria-label="Mover para baixo" onClick={() => moveTutorial(tutorial, 1)} disabled={index === tutorials.length - 1 || update.isPending}><ArrowDown className="h-4 w-4" /></Button><Button variant="ghost" size="icon" title={tutorial.isPublished ? "Ocultar" : "Publicar"} aria-label={tutorial.isPublished ? "Ocultar" : "Publicar"} onClick={() => togglePublication(tutorial)} disabled={update.isPending}>{tutorial.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button><Button variant="ghost" size="icon" title="Editar" aria-label="Editar" onClick={() => openEdit(tutorial)}><Edit2 className="h-4 w-4" /></Button><Button variant="ghost" size="icon" title="Excluir" aria-label="Excluir" onClick={async () => { if (!confirm(`Excluir o tutorial “${tutorial.title}”?`)) return; try { await remove.mutateAsync({ id: tutorial.id }); await invalidate(); toast.success("Tutorial excluído."); } catch (error) { toast.error((error as Error).message || "Não foi possível excluir o tutorial."); } }} disabled={remove.isPending}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></article>)}</div>}
      </CardContent>
    </Card>
  );
}
