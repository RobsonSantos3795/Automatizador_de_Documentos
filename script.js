document.addEventListener('DOMContentLoaded', () => {
    const csvFile = document.getElementById('csvFile');
    const btnGenerate = document.getElementById('btnGenerate');
    const btnPrint = document.getElementById('btnPrint');
    const documentContainer = document.getElementById('documentContainer');
    const templateDoc = document.getElementById('templateDoc');

    let csvData = []; 

    // Habilita o botão 'Gerar' após o arquivo ser selecionado
    csvFile.addEventListener('change', () => {
        btnGenerate.disabled = !csvFile.files.length;
        btnPrint.disabled = true; 
    });

    // Função principal para ler e processar o CSV
    btnGenerate.addEventListener('click', () => {
        if (!csvFile.files.length) {
            alert("Por favor, selecione um arquivo CSV.");
            return;
        }

        // Usa Papa Parse para ler o arquivo
        Papa.parse(csvFile.files[0], {
            header: true, // Usa a primeira linha como cabeçalho
            dynamicTyping: true, 
            skipEmptyLines: true,
            delimiter: "", // Tenta adivinhar o delimitador (vírgula/ponto-e-vírgula)
            complete: function(results) {
                // Filtra linhas que são totalmente vazias
                csvData = results.data.filter(row => 
                    Object.values(row || {}).some(v => v !== null && v !== '')
                ); 
                
                if (csvData.length === 0) {
                    alert("O arquivo CSV está vazio ou os cabeçalhos não foram detectados corretamente.");
                    return;
                }

                generateDocuments(csvData);
            },
            error: function(error) {
                console.error("Erro ao analisar o CSV:", error);
                alert("Ocorreu um erro ao processar o arquivo. Verifique se é um CSV válido.");
            }
        });
    });

    // Função que percorre os dados e cria os documentos (uma folha por linha)
    function generateDocuments(data) {
        // Limpa o container antes de inserir novos documentos
        documentContainer.innerHTML = '';
        documentContainer.appendChild(templateDoc); 

        data.forEach(linha => {
            // 1. CLONAR O MODELO
            const novaFolha = templateDoc.cloneNode(true);
            novaFolha.id = ''; 
            novaFolha.classList.remove('template');
            novaFolha.classList.add('generated');

            // 2. PREENCHER OS DADOS (Mapeamento dos campos do CSV)
            const placeholders = novaFolha.querySelectorAll('[data-field]');
            
            placeholders.forEach(placeholder => {
                const fieldName = placeholder.getAttribute('data-field');
                // Preenche com o valor da linha CSV
                const fieldValue = linha[fieldName] !== undefined ? (linha[fieldName] || "") : "";
                placeholder.textContent = fieldValue;
            });

            // 3. LÓGICA ESPECÍFICA PARA O REGISTRO FOTOGRÁFICO
            const regFotoStatusElement = novaFolha.querySelector('#regFotoStatus');
            const regFotoDataElement = novaFolha.querySelector('#regFotoData');

            // Colunas utilizadas para a lógica (nomes exatos do CSV)
            const rvtContent = linha['RELATÓRIO DE VISITA TÉCNICA - RVT'] ? String(linha['RELATÓRIO DE VISITA TÉCNICA - RVT']).toUpperCase().trim() : '';
            const dataPendencia = linha['DATA DO E-MAIL DAS PENDÊNCIAS APONTADAS PELA COINF/NTE'] || '';

            let statusSim = `( ) SIM`;
            let statusNao = `( ) NÃO`;
            
            // Verifica se o RVT sugere que o registro está OK
            if (rvtContent.includes('TEM RELATÓRIO NO SEI') || rvtContent.includes('SIM/APTO') || rvtContent.includes('APROVADO') || rvtContent.includes('100%')) {
                statusSim = `(X) SIM`;
            } else if (dataPendencia) {
                 // Se tem data de pendência, é mais provável que seja NÃO ou PENDENTE
                 statusNao = `(X) NÃO (PENDÊNCIA)`;
            }

            // Célula 1: Status (X) SIM / ( ) NÃO
            regFotoStatusElement.innerHTML = `${statusSim} / ${statusNao}`; 
            
            // Célula 2: Data da Pendência
            regFotoDataElement.textContent = dataPendencia;


            // 4. ADICIONAR AO CONTAINER
            documentContainer.appendChild(novaFolha);
        });
        
        // Habilita o botão de impressão
        btnPrint.disabled = false;
        alert(`Sucesso! Foram gerados ${data.length} documentos. Clique em "Imprimir Todas as Folhas (Salvar PDF)" para visualizar e salvar o arquivo.`);
    }
});