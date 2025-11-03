// =================================================================
// 1. Variáveis Globais e Configurações de Dados
// =================================================================
let transactions = [];
const STORAGE_KEY_PF = 'financas_pf';
const STORAGE_KEY_PJ = 'financas_pj';

// Elementos do DOM
const form = document.getElementById('form-transacao');
const listaTransacoes = document.getElementById('lista-transacoes');
const tipoPessoaSeletor = document.getElementById('tipo-pessoa');
const limparDadosBtn = document.getElementById('limpar-dados');
const exportarPdfBtn = document.getElementById('exportar-pdf');

let currentType = tipoPessoaSeletor.value; // 'PF' ou 'PJ'

// Mapeamento de categorias para simplificar a visualização do gráfico
const CATEGORY_MAP = {
    'receita_principal': 'Receita',
    'receita_extra': 'Receita',
    'despesa_fixa_aluguel': 'Fixa',
    'despesa_fixa_servicos': 'Fixa',
    'despesa_fixa_impostos': 'Fixa',
    'despesa_fixa_outros': 'Fixa',
    'despesa_variavel_alimentacao': 'Variável',
    'despesa_variavel_transporte': 'Variável',
    'despesa_variavel_diversos': 'Variável',
    'investimento': 'Compromisso', // Agrupamento para balanço
    'parcelamento': 'Compromisso',
    'divida_juros': 'Compromisso'
};

// =================================================================
// 2. Funções de Persistência (localStorage) e Formatação
// =================================================================

const getStorageKey = (type) => type === 'PF' ? STORAGE_KEY_PF : STORAGE_KEY_PJ;

const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
};

// Carregar dados salvos
const loadTransactions = (type) => {
    const data = localStorage.getItem(getStorageKey(type));
    transactions = data ? JSON.parse(data) : [];
};

// Salvar dados
const saveTransactions = (type) => {
    localStorage.setItem(getStorageKey(type), JSON.stringify(transactions));
};


// =================================================================
// 3. Lógica Principal: Cálculo e Atualização da Interface
// =================================================================

let chartInstance = null; // Para armazenar a instância do gráfico

const updateUI = () => {
    let totalReceitas = 0;
    let totalDespesas = 0;
    let totalParcelamentos = 0;
    let totalDividas = 0;
    let saldoAcumulado = 0; // O FATOR DE SOMA
    const despesasPorCategoria = {};

    listaTransacoes.innerHTML = '';

    transactions.forEach(t => {
        const valor = parseFloat(t.valor);
        const isReceita = t.categoria.startsWith('receita');
        const isDespesa = !isReceita;
        const tipoClass = isReceita ? 'positivo' : 'negativo';

        // 1. Cálculos de Totais
        if (isReceita) {
            totalReceitas += valor;
            saldoAcumulado += valor;
        } else {
            totalDespesas += valor;
            saldoAcumulado -= valor;
        }

        if (t.categoria === 'parcelamento') {
            totalParcelamentos += valor;
        } else if (t.categoria === 'divida_juros') {
            totalDividas += valor;
        }

        // 2. Agrupamento para Gráfico (Somente Despesas, Dívidas e Parcelamentos)
        if (isDespesa && t.categoria !== 'investimento') {
            const categoriaDisplay = CATEGORY_MAP[t.categoria] || 'Outros';
            despesasPorCategoria[categoriaDisplay] = (despesasPorCategoria[categoriaDisplay] || 0) + valor;
        }
        
        // 3. Renderização da Tabela com Saldo Acumulado
        const row = listaTransacoes.insertRow();
        const saldoClass = saldoAcumulado >= 0 ? 'positivo' : 'negativo';
        
        row.innerHTML = `
            <td>${t.data}</td>
            <td>${t.descricao}</td>
            <td>${t.categoria.replace(/_/g, ' ')}</td>
            <td class="valor ${tipoClass}">${formatCurrency(valor)}</td>
            <td class="valor ${saldoClass}">${formatCurrency(saldoAcumulado)}</td>
            <td><button class="btn-excluir" data-id="${t.id}">Excluir</button></td>
        `;
    });

    // 4. Atualização do Dashboard
    const saldoFinal = totalReceitas - totalDespesas;
    document.getElementById('valor-receitas').textContent = formatCurrency(totalReceitas);
    document.getElementById('valor-despesas').textContent = formatCurrency(totalDespesas);
    
    const saldoElement = document.getElementById('valor-saldo');
    saldoElement.textContent = formatCurrency(saldoFinal);
    saldoElement.className = 'valor ' + (saldoFinal >= 0 ? 'positivo' : 'negativo');

    document.getElementById('total-parcelas').textContent = formatCurrency(totalParcelamentos);
    document.getElementById('total-dividas').textContent = formatCurrency(totalDividas);
    document.getElementById('current-type-display').textContent = currentType;
    document.getElementById('limpar-tipo').textContent = currentType;

    // 5. Geração de Gráfico
    renderChart(despesasPorCategoria);

    // 6. Salvar após a atualização
    saveTransactions(currentType);
};

// Geração de Gráfico (Doughnut Chart)
const renderChart = (data) => {
    if (chartInstance) {
        chartInstance.destroy(); 
    }

    const ctx = document.getElementById('grafico-despesas').getContext('2d');
    
    const labels = Object.keys(data);
    const valores = Object.values(data);
    
    const cores = [
        '#dc3545', '#ffc107', '#007bff', '#28a745', '#17a2b8', 
        '#6f42c1', '#fd7e14'
    ];

    chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: valores,
                backgroundColor: cores.slice(0, labels.length),
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                }
            }
        }
    });
};


// =================================================================
// 4. Manipuladores de Eventos
// =================================================================

// Submissão do Formulário (Adicionar Transação)
form.addEventListener('submit', (e) => {
    e.preventDefault();

    const newTransaction = {
        id: Date.now(),
        data: document.getElementById('data-registro').value,
        descricao: document.getElementById('descricao').value,
        // Garante que o valor é salvo como string para consistência no JSON
        valor: document.getElementById('valor').value, 
        categoria: document.getElementById('tipo-categoria').value,
        tipoPessoa: currentType 
    };

    transactions.push(newTransaction);
    form.reset(); 
    updateUI();
});

// Deleção de Transação
listaTransacoes.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-excluir')) {
        const idToDelete = parseInt(e.target.dataset.id);
        transactions = transactions.filter(t => t.id !== idToDelete);
        updateUI();
    }
});

// Limpar Todos os Dados
limparDadosBtn.addEventListener('click', () => {
    if (confirm(`Tem certeza que deseja limpar TODOS os dados salvos para ${currentType}? Esta ação é irreversível e zerará o histórico de ${currentType}.`)) {
        localStorage.removeItem(getStorageKey(currentType));
        loadTransactions(currentType); 
        updateUI();
    }
});

// Troca de PF/PJ (Recarrega os dados)
tipoPessoaSeletor.addEventListener('change', (e) => {
    currentType = e.target.value;
    loadTransactions(currentType); 
    updateUI();
});

// Exportação para PDF (Simples via CSS Print)
exportarPdfBtn.addEventListener('click', () => {
    // Oculta botões e elementos que não devem aparecer no relatório impresso
    document.querySelectorAll('.action-buttons, #registro, #calculadora, footer').forEach(el => el.style.display = 'none');
    
    // Aciona a impressão/geração de PDF nativa do navegador
    window.print();
    
    // Restaura a visualização da página após o print
    document.querySelectorAll('.action-buttons, #registro, #calculadora, footer').forEach(el => el.style.display = '');
});


// =================================================================
// 5. Calculadora Básica Funcional
// =================================================================

const calculatorDisplay = document.getElementById('display');
const calculatorUI = document.getElementById('calculadora-ui');

// Botões da calculadora
const buttons = [
    'C', '(', ')', '/', 
    '7', '8', '9', '*', 
    '4', '5', '6', '-', 
    '1', '2', '3', '+',
    '0', '.', '=',
];

// Injeta os botões no HTML
buttons.forEach(text => {
    const button = document.createElement('button');
    button.textContent = text;
    button.dataset.value = text;
    button.classList.add('calc-btn');
    if (text === 'C') button.classList.add('btn-perigo');
    if (text === '=') button.classList.add('btn-igual');
    
    calculatorUI.appendChild(button);
});

// Lógica da calculadora
calculatorUI.addEventListener('click', (e) => {
    const btn = e.target.dataset.value;
    let currentExpression = calculatorDisplay.value === '0' ? '' : calculatorDisplay.value;

    if (!btn || e.target.tagName !== 'BUTTON') return;

    if (btn === 'C') {
        calculatorDisplay.value = '0';
    } else if (btn === '=') {
        try {
            // Usa a função nativa eval() para calcular e limita a duas casas decimais
            let result = eval(currentExpression); 
            calculatorDisplay.value = isFinite(result) ? parseFloat(result).toFixed(2) : 'Erro';
        } catch {
            calculatorDisplay.value = 'Erro';
        }
    } else {
        // Lógica para construir a expressão no display
        if (calculatorDisplay.value === '0' && !isNaN(parseInt(btn)) && btn !== '.') {
            calculatorDisplay.value = btn;
        } else {
            const isOperator = ['+', '-', '*', '/'].includes(btn);
            const lastChar = currentExpression.slice(-1);
            
            // Impede operadores repetidos ou no início (exceto para o sinal de menos)
            if (isOperator && ['+', '*', '/'].includes(lastChar)) {
                 calculatorDisplay.value = currentExpression.slice(0, -1) + btn; 
            } else if (calculatorDisplay.value === '0' && ['*', '/'].includes(btn)) {
                 // Não permite iniciar com multiplicação ou divisão
                 return;
            } else {
                 calculatorDisplay.value = currentExpression + btn;
            }
        }
    }
});


// =================================================================
// 6. Inicialização
// =================================================================

document.addEventListener('DOMContentLoaded', () => {
    loadTransactions(currentType);
    updateUI();
});