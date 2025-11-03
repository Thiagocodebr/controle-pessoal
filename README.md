# 📊 Multi-Controle Financeiro Pessoal (PF/PJ)

Uma aplicação simples, local e 100% Front-end para gerenciamento de finanças pessoais (Pessoa Física) e profissionais (Pessoa Jurídica), com persistência de dados no navegador.

Este projeto foi construído para ser um dashboard financeiro prático, fácil de usar e compartilhar.

## ✨ Funcionalidades Principais

* **Controle Duplo (PF/PJ):** Os dados são armazenados separadamente no navegador (`localStorage`) para Pessoa Física (CPF) e Pessoa Jurídica (CNPJ), garantindo que suas contas não se misturem.
* **Persistência de Dados:** Todos os registros e configurações são salvos automaticamente no seu navegador e persistem mesmo após fechar a página.
* **Balanço Acumulado:** A tabela de transações exibe o saldo acumulado após cada registro, permitindo rastrear seu dinheiro em tempo real.
* **Categorização Detalhada:** Suporte a categorias de despesas Fixas, Variáveis, Parcelamentos e Dívidas.
* **Visualização e Gráficos:** Exibe o balanço geral e um gráfico de distribuição das despesas.
* **Calculadora Integrada:** Inclui uma calculadora básica funcional para auxílio rápido nos lançamentos de valores.
* **Exportação para PDF:** Geração simplificada de relatórios prontos para impressão/PDF.

## 🛠️ Tecnologias Utilizadas

Este projeto é um **Front-end puro** e roda inteiramente no seu navegador, sem necessidade de servidores (*back-end*).

* **HTML5:** Estrutura e Acessibilidade.
* **CSS3:** Estilização e Responsividade.
* **JavaScript (ES6+):** Lógica, Persistência de Dados (`localStorage`), Cálculos e Funcionalidades.
* **Chart.js:** Biblioteca para geração dos gráficos de distribuição de despesas.
* **jsPDF:** Biblioteca para suporte à exportação de relatórios.

## 🚀 Como Utilizar

Por se tratar de um projeto 100% Front-end, o uso é extremamente simples:

1.  **Baixar:** Faça o download ou clone este repositório para o seu computador.
    ```bash
    git clone [LINK DO SEU REPOSITORIO AQUI]
    ```
2.  **Abrir:** Abra o arquivo `index.html` em qualquer navegador moderno (Chrome, Firefox, Edge, etc.).
3.  **Começar:** Selecione o modo `PF` ou `PJ` e comece a registrar suas transações. Os dados serão salvos automaticamente!

## 🤝 Como Contribuir (Se for o caso)

Se você, ou algum amigo que esteja usando, quiser sugerir melhorias, correções ou novas funcionalidades:

1.  Faça um Fork do projeto.
2.  Crie uma nova branch (`git checkout -b feature/melhoria-top`).
3.  Faça suas alterações e commit (`git commit -m 'Adiciona: Nova funcionalidade X'`).
4.  Faça o Push para a branch (`git push origin feature/melhoria-top`).
5.  Abra um Pull Request.

## 📄 Licença

Este projeto está sob a Licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.