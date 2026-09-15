(function (window, document) {
    'use strict';

    if (window.__SIAP_SALVAR_ABRIR_PROXIMA_LOADED__) return;
    window.__SIAP_SALVAR_ABRIR_PROXIMA_LOADED__ = true;

    const KEY_NEXT_AULA = 'siap_next_aula_after_save';
    const KEY_REPLICATION_BATCH = 'tm_gpt_replication_batch_v1';
    const KEY_GENERATED_PLANS = 'tm_gpt_generatedPlans';
    const KEY_CURRENT_PLAN_INDEX = 'tm_gpt_currentPlanIndex';
    const KEY_AUTO_MODE = 'tm_gpt_auto_mode';
    const KEY_RUNNING = 'tm_gpt_running';
    const KEY_PENDING_PREVIOUS = 'tm_gpt_pending_previous_lesson';
    const KEY_PENDING_NEXT_INDEX = 'tm_gpt_pending_next_plan_index';
    const KEY_PENDING_NEXT_AUTO = 'tm_gpt_pending_next_auto_mode';
    const LISTING_PATH = '/AcompanhamentoPlanejamentoProfessorListagem.aspx';
    const IDS = {
        numeroAula: 'cphFuncionalidade_cphCampos_txtNumeroAula',
        btnSalvar: 'cphFuncionalidade_btnAlterar',
        btnPainel: 'siap_btn_salvar_abrir_proxima'
    };

    const POSTBACK_TARGET_CALENDARIO =
        'ctl00$ctl00$cphFuncionalidade$cphCampos$CalendarioPlanejamento';

    let hooksRegistrados = false;
    let tentativaAberturaEmAndamento = false;
    let filaListagemEmAndamento = false;

    function log() {
        try {
            console.log('[SIAP salvar->turma->proxima]', ...arguments);
        } catch (_) {}
    }

    function isPaginaEdicaoAula() {
        return /PlanejamentoProfessorPlanejamentoAulaEdicao\.aspx/i.test(window.location.href)
            || !!document.querySelector('form[action*="PlanejamentoProfessorPlanejamentoAulaEdicao.aspx"]');
    }

    function isPaginaTurma() {
        return /PlanejamentoProfessorTurmaEdicao\.aspx/i.test(window.location.href)
            || !!document.querySelector('form[action*="PlanejamentoProfessorTurmaEdicao.aspx"]');
    }

    function isPaginaListagem() {
        return /AcompanhamentoPlanejamentoProfessorListagem\.aspx/i.test(window.location.href);
    }

    function isPaginaRelevante() {
        return isPaginaEdicaoAula() || isPaginaTurma() || isPaginaListagem();
    }

    function normalizeKey(value) {
        return String(value || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/\s+/g, ' ')
            .trim();
    }

    function getSerieAno(turma) {
        const match = String(turma || '').trim().match(/^(\d{1,2})/);
        return match ? match[1] : String(turma || '').trim();
    }

    function getBatch() {
        if (window.SIAPStorage?.getReplicationBatch) {
            return window.SIAPStorage.getReplicationBatch();
        }

        try {
            const raw = window.sessionStorage.getItem(KEY_REPLICATION_BATCH);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    }

    function setBatch(batch) {
        if (window.SIAPStorage?.setReplicationBatch) {
            return window.SIAPStorage.setReplicationBatch(batch);
        }

        try {
            if (batch) window.sessionStorage.setItem(KEY_REPLICATION_BATCH, JSON.stringify(batch));
            else window.sessionStorage.removeItem(KEY_REPLICATION_BATCH);
        } catch (_) {}
        return batch;
    }

    function clearBatch() {
        if (window.SIAPStorage?.clearReplicationBatch) {
            window.SIAPStorage.clearReplicationBatch();
            return;
        }
        try { window.sessionStorage.removeItem(KEY_REPLICATION_BATCH); } catch (_) {}
    }

    function isReplicationBatchActive() {
        const batch = getBatch();
        return !!(batch && ['source', 'target', 'list'].includes(batch.stage));
    }

    function iniciarLoteReplicacao(context = {}) {
        const existing = getBatch();
        if (existing && ['source', 'target', 'list'].includes(existing.stage)) return existing;

        const referrer = String(document.referrer || '');
        const returnUrl = /^https?:\/\/siap\.educacao\.go\.gov\.br\//i.test(referrer) &&
            /AcompanhamentoPlanejamentoProfessorListagem\.aspx/i.test(referrer)
            ? referrer
            : `${window.location.origin}${LISTING_PATH}`;

        const batch = {
            version: 1,
            stage: 'source',
            disciplina: String(context.disciplina || '').trim(),
            serieAno: String(context.serieAno || getSerieAno(context.turma)).trim(),
            turmaOrigem: String(context.turma || '').trim(),
            numeroAulaInicial: String(context.numeroAula || '').trim(),
            queue: [],
            nextTargetIndex: 0,
            currentTarget: null,
            returnUrl,
            updatedAt: Date.now()
        };

        setBatch(batch);
        log('Lote de replicação iniciado para', batch.disciplina, batch.turmaOrigem, '| aula', batch.numeroAulaInicial || '?');
        return batch;
    }

    function marcarRetornoParaListagem() {
        const batch = getBatch();
        if (!batch) return false;

        const nextTargetIndex = batch.stage === 'target'
            ? Number(batch.nextTargetIndex || 0) + 1
            : Number(batch.nextTargetIndex || 0);

        setBatch({
            ...batch,
            stage: 'list',
            nextTargetIndex,
            returnToList: true,
            updatedAt: Date.now()
        });
        log('Última aula da turma concluída. Retornando à listagem para a próxima turma.');
        return true;
    }

    function parseTurmaLabel(value) {
        const text = String(value || '').replace(/\s+/g, ' ').trim();
        return text.split(' ')[0] || text;
    }

    function escapeSelectorValue(value) {
        const text = String(value || '');
        if (window.CSS && typeof window.CSS.escape === 'function') return window.CSS.escape(text);
        return text.replace(/(["\\.#:[\],=])/g, '\\$1');
    }

    function readListRows() {
        return Array.from(document.querySelectorAll('.planejamentoContent')).map((row, rowIndex) => {
            const disciplina = String(
                row.previousElementSibling?.textContent ||
                row.closest('.row, .disciplina, li')?.querySelector('.disciplina')?.textContent ||
                ''
            ).replace(/\s+/g, ' ').trim();
            const turmaLabel = String(row.querySelector('.turma')?.textContent || '').replace(/\s+/g, ' ').trim();
            const turma = parseTurmaLabel(turmaLabel);
            const aulas = Array.from(row.querySelectorAll('.aula[numeroaula]')).map((aula) => ({
                numero: String(aula.getAttribute('numeroaula') || '').trim(),
                codigoTurma: String(aula.getAttribute('codigoturma') || '').trim(),
                planejada: (() => {
                    const className = String(aula.className || '');
                    return /\bplanejada\b/i.test(className) && !/\bnaoPlanejada\b/i.test(className);
                })(),
                element: aula
            }));

            return {
                rowIndex,
                disciplina,
                disciplinaKey: normalizeKey(disciplina),
                turma,
                turmaLabel,
                serieAno: getSerieAno(turma),
                aulas,
                codigoTurma: aulas.find((aula) => aula.codigoTurma)?.codigoTurma || ''
            };
        }).filter((row) => row.disciplina && row.turma && row.aulas.length);
    }

    function montarFilaDeTurmas(batch) {
        const inicio = String(batch.numeroAulaInicial || '').trim();
        const candidatos = readListRows().filter((row) =>
            row.disciplinaKey === normalizeKey(batch.disciplina) &&
            String(row.serieAno) === String(batch.serieAno)
        );

        const possuiAulaInicial = (row) => row.aulas.some((aula) => aula.numero === inicio);
        const origem = candidatos.find((row) =>
            normalizeKey(row.turma) === normalizeKey(batch.turmaOrigem) && possuiAulaInicial(row)
        );

        const fila = [];
        const codigosUsados = new Set();
        candidatos.forEach((row) => {
            const aulaInicial = row.aulas.find((aula) => aula.numero === inicio);
            if (!aulaInicial || aulaInicial.planejada) return;
            if (origem && row.rowIndex === origem.rowIndex) return;
            const codigo = aulaInicial.codigoTurma || row.codigoTurma || `row-${row.rowIndex}`;
            if (codigosUsados.has(codigo)) return;
            codigosUsados.add(codigo);
            fila.push({
                rowIndex: row.rowIndex,
                codigoTurma: aulaInicial.codigoTurma || row.codigoTurma || '',
                turma: row.turma,
                turmaLabel: row.turmaLabel,
                disciplina: row.disciplina,
                serieAno: row.serieAno,
                numeroAulaInicial: inicio
            });
        });

        return { origem, fila };
    }

    function clearExecutionStorageForNextTarget() {
        try {
            window.sessionStorage.setItem(KEY_CURRENT_PLAN_INDEX, '0');
            window.sessionStorage.setItem(KEY_AUTO_MODE, '1');
            window.sessionStorage.removeItem(KEY_RUNNING);
            window.sessionStorage.removeItem(KEY_NEXT_AULA);
            window.sessionStorage.removeItem(KEY_PENDING_PREVIOUS);
            window.sessionStorage.removeItem(KEY_PENDING_NEXT_INDEX);
            window.sessionStorage.removeItem(KEY_PENDING_NEXT_AUTO);
        } catch (_) {}
    }

    function findTargetLesson(target) {
        const candidates = Array.from(document.querySelectorAll('.planejamentoContent'));
        const row = candidates.find((candidate, index) => {
            const turma = parseTurmaLabel(candidate.querySelector('.turma')?.textContent || '');
            const aula = candidate.querySelector(`.aula[numeroaula="${escapeSelectorValue(target.numeroAulaInicial)}"][codigoturma="${escapeSelectorValue(target.codigoTurma)}"]`);
            if (normalizeKey(turma) === normalizeKey(target.turma) && aula) return true;
            return Number(target.rowIndex) === index && !!candidate.querySelector(`.aula[numeroaula="${escapeSelectorValue(target.numeroAulaInicial)}"]`);
        });
        if (!row) return null;
        return row.querySelector(`.aula[numeroaula="${escapeSelectorValue(target.numeroAulaInicial)}"][codigoturma="${escapeSelectorValue(target.codigoTurma)}"]`)
            || row.querySelector(`.aula[numeroaula="${escapeSelectorValue(target.numeroAulaInicial)}"]`);
    }

    async function processarFilaNaListagem() {
        if (!isPaginaListagem()) return false;
        const batch = getBatch();
        if (!batch || batch.stage !== 'list' || !batch.returnToList) return false;
        if (filaListagemEmAndamento) return true;
        filaListagemEmAndamento = true;

        try {
            await sleep(500);
            const built = montarFilaDeTurmas(batch);
            const fila = batch.queue?.length ? batch.queue : built.fila;
            const index = Math.max(0, Number(batch.nextTargetIndex || 0));

            if (!fila.length || index >= fila.length) {
                if (window.SIAPStorage?.clearPlanExecutionState) {
                    window.SIAPStorage.clearPlanExecutionState();
                } else {
                    clearBatch();
                    window.sessionStorage.removeItem(KEY_AUTO_MODE);
                    window.sessionStorage.removeItem(KEY_RUNNING);
                    window.sessionStorage.removeItem(KEY_CURRENT_PLAN_INDEX);
                    window.sessionStorage.removeItem(KEY_GENERATED_PLANS);
                    window.sessionStorage.removeItem(KEY_NEXT_AULA);
                }
                log('Replicação concluída: nenhuma outra turma elegível ficou pendente.');
                window.alert('Replicação concluída em todas as turmas elegíveis.');
                return true;
            }

            const target = fila[index];
            const element = findTargetLesson(target);
            if (!element) {
                log('Turma pendente não encontrada na listagem:', target.turmaLabel || target.turma);
                setBatch({ ...batch, queue: fila, nextTargetIndex: index + 1, returnToList: true, updatedAt: Date.now() });
                filaListagemEmAndamento = false;
                window.setTimeout(processarFilaNaListagem, 250);
                return true;
            }

            setBatch({
                ...batch,
                stage: 'target',
                queue: fila,
                nextTargetIndex: index,
                currentTarget: target,
                returnToList: false,
                updatedAt: Date.now()
            });
            clearExecutionStorageForNextTarget();
            log(`Abrindo próxima turma para replicação: ${target.turmaLabel || target.turma} (${index + 1}/${fila.length}).`);
            element.click();
            return true;
        } finally {
            filaListagemEmAndamento = false;
        }
    }

    function getNumeroAulaAtual() {
        const el = document.getElementById(IDS.numeroAula);
        if (!el) return NaN;
        return parseInt((el.value || '').trim(), 10);
    }

    function getBtnSalvar() {
        return document.getElementById(IDS.btnSalvar);
    }

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function getPRM() {
        return window.Sys?.WebForms?.PageRequestManager?.getInstance?.() || null;
    }

    async function esperarFimAsync(timeout) {
        timeout = timeout || 15000;

        const prm = getPRM();
        if (!prm) return true;

        const inicio = Date.now();
        while (prm.get_isInAsyncPostBack()) {
            if (Date.now() - inicio > timeout) return false;
            await sleep(120);
        }
        return true;
    }

    function salvarProximaAulaNoStorage(numero) {
        window.sessionStorage.setItem(KEY_NEXT_AULA, String(numero));
    }

    function lerProximaAulaDoStorage() {
        const valor = window.sessionStorage.getItem(KEY_NEXT_AULA);
        return valor ? parseInt(valor, 10) : NaN;
    }

    function limparStorage() {
        window.sessionStorage.removeItem(KEY_NEXT_AULA);
    }

    async function salvarEAguardarRedirecionamento() {
        const atual = getNumeroAulaAtual();
        if (isNaN(atual)) {
            window.alert('Não foi possível ler o número da aula atual.');
            return;
        }

        const btnSalvar = getBtnSalvar();
        if (!btnSalvar) {
            window.alert('Botão Salvar não encontrado.');
            return;
        }

        const ok = await esperarFimAsync();
        if (!ok) {
            window.alert('A página ainda está processando.');
            return;
        }

        const proxima = atual + 1;
        salvarProximaAulaNoStorage(proxima);
        log('Aula atual:', atual, '| Próxima salva no storage:', proxima);

        btnSalvar.click();
    }

    async function salvarEAguardarRetornoListagem() {
        const atual = getNumeroAulaAtual();
        if (isNaN(atual)) {
            throw new Error('Não foi possível ler o número da aula atual para retornar à listagem.');
        }

        const btnSalvar = getBtnSalvar();
        if (!btnSalvar) {
            throw new Error('Botão Salvar não encontrado para concluir a turma.');
        }

        const ok = await esperarFimAsync();
        if (!ok) {
            throw new Error('A página ainda está processando.');
        }

        limparStorage();
        marcarRetornoParaListagem();
        log('Salvando a última aula da turma e preparando retorno à listagem.');
        btnSalvar.click();
    }

    function abrirAulaNoCalendario(numero) {
        if (!numero || Number.isNaN(numero)) return false;

        const seletor = '[numeroaula="' + numero + '"]';
        const bloco = document.querySelector(seletor);

        if (bloco) {
            log('Abrindo aula pelo bloco do calendário:', numero);
            bloco.click();
            return true;
        }

        if (typeof window.__doPostBack === 'function') {
            log('Abrindo aula via __doPostBack:', numero);
            window.__doPostBack(POSTBACK_TARGET_CALENDARIO, String(numero));
            return true;
        }

        return false;
    }

    async function tentarAbrirProximaAoEntrarNaPaginaTurma() {
        if (isPaginaListagem()) {
            try {
                await processarFilaNaListagem();
            } catch (err) {
                log('Falha ao continuar a fila de replicação:', err?.message || err);
                window.sessionStorage.removeItem(KEY_AUTO_MODE);
                window.alert(`Não foi possível continuar a replicação: ${err?.message || err}`);
            }
            return;
        }

        if (!isPaginaTurma()) return;
        if (tentativaAberturaEmAndamento) return;

        const batch = getBatch();
        if (batch?.stage === 'list' && batch.returnToList) {
            tentativaAberturaEmAndamento = true;
            try {
                limparStorage();
                await sleep(450);
                const url = batch.returnUrl || `${window.location.origin}${LISTING_PATH}`;
                log('Voltando à listagem para escolher a próxima turma:', url);
                window.location.assign(url);
            } finally {
                window.setTimeout(function () {
                    tentativaAberturaEmAndamento = false;
                }, 1000);
            }
            return;
        }

        const proxima = lerProximaAulaDoStorage();
        if (isNaN(proxima)) return;

        tentativaAberturaEmAndamento = true;

        try {
            await sleep(500);
            const ok = await esperarFimAsync();
            if (!ok) return;

            const abriu = abrirAulaNoCalendario(proxima);
            if (abriu) {
                limparStorage();
            } else {
                log('Não consegui abrir a próxima aula:', proxima);
            }
        } finally {
            window.setTimeout(function () {
                tentativaAberturaEmAndamento = false;
            }, 1000);
        }
    }

    function injetarEstilo() {
        if (document.getElementById('siap-style-salvar-abrir-proxima')) return;
        if (!document.head) return;

        const style = document.createElement('style');
        style.id = 'siap-style-salvar-abrir-proxima';
        style.textContent = [
            '#' + IDS.btnPainel + ' {',
            '  margin-left: 8px;',
            '  padding: 6px 12px;',
            '  border: 1px solid #64B65D;',
            '  background: #64B65D;',
            '  color: white;',
            '  border-radius: 4px;',
            '  cursor: pointer;',
            '  font-size: 12px;',
            '  vertical-align: middle;',
            '}',
            '#' + IDS.btnPainel + ':hover {',
            '  opacity: 0.92;',
            '}',
            '#' + IDS.btnPainel + ':disabled {',
            '  opacity: 0.7;',
            '  cursor: wait;',
            '}'
        ].join('\n');

        document.head.appendChild(style);
    }

    function criarBotaoPainel() {
        if (!isPaginaEdicaoAula()) return;

        let btn = document.getElementById(IDS.btnPainel);
        if (btn) {
            if (!btn.dataset.siapBindOk) {
                btn.addEventListener('click', salvarEAguardarRedirecionamento);
                btn.dataset.siapBindOk = '1';
            }
            return;
        }

        btn = document.createElement('button');
        btn.type = 'button';
        btn.id = IDS.btnPainel;
        btn.textContent = 'Salvar e abrir próxima';
        btn.title = 'Salva a aula atual e, na página da turma, abre a próxima aula';
        btn.addEventListener('click', salvarEAguardarRedirecionamento);
        btn.dataset.siapBindOk = '1';

        const blocoBotoes = document.querySelector('p.botoes');
        if (blocoBotoes) {
            blocoBotoes.appendChild(btn);
            return;
        }

        const inputNumero = document.getElementById(IDS.numeroAula);
        if (inputNumero) {
            inputNumero.insertAdjacentElement('afterend', btn);
        }
    }

    function init() {
        if (!isPaginaRelevante()) return;
        injetarEstilo();
        criarBotaoPainel();
        tentarAbrirProximaAoEntrarNaPaginaTurma();
    }

    function registrarHooksAspNet() {
        if (hooksRegistrados) return;
        hooksRegistrados = true;

        const prm = getPRM();
        if (prm && typeof prm.add_endRequest === 'function') {
            prm.add_endRequest(function () {
                window.setTimeout(init, 250);
            });
            return;
        }

        if (window.Sys?.Application?.add_load) {
            window.Sys.Application.add_load(function () {
                window.setTimeout(init, 250);
            });
        }
    }

    function bootstrap() {
        if (!isPaginaRelevante()) return;
        init();
        registrarHooksAspNet();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
    } else {
        bootstrap();
    }

    window.SIAPSalvarAbrirProxima = {
        init: init,
        salvarEAguardarRedirecionamento: salvarEAguardarRedirecionamento,
        salvarEAguardarRetornoListagem: salvarEAguardarRetornoListagem,
        tentarAbrirProximaAoEntrarNaPaginaTurma: tentarAbrirProximaAoEntrarNaPaginaTurma,
        iniciarLoteReplicacao: iniciarLoteReplicacao,
        marcarRetornoParaListagem: marcarRetornoParaListagem,
        isReplicationBatchActive: isReplicationBatchActive,
        getReplicationBatch: getBatch,
        clearReplicationBatch: clearBatch,
        processarFilaNaListagem: processarFilaNaListagem
    };
})(window, document);
