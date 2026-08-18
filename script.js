document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    carregarPacientes();
    iniciarRelogio();
    setInterval(atualizarPainel, 3000);

    const form = document.getElementById('patient-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const novoPaciente = {
            nome: document.getElementById('nome').value,
            idade: parseInt(document.getElementById('idade').value),
            genero: document.getElementById('genero').value,
            condicao: document.getElementById('condicao').value,
            telefone: document.getElementById('telefone').value,
            status: document.getElementById('status').value
        };

        try {
            const response = await fetch('/api/pacientes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(novoPaciente)
            });

            if (response.ok) {
                form.reset();
                carregarPacientes();
                alert('Paciente cadastrado com sucesso!');
            } else {
                alert('Erro ao cadastrar paciente.');
            }
        } catch (error) {
            console.error('Erro:', error);
        }
    });
});

function mudarAba(aba) {
    const secaoGestao = document.getElementById('secao-gestao');
    const secaoPainel = document.getElementById('secao-painel');
    const btnGestao = document.getElementById('btn-gestao');
    const btnPainel = document.getElementById('btn-painel');

    if (aba === 'gestao') {
        secaoGestao.classList.remove('hidden');
        secaoPainel.classList.add('hidden');
        btnGestao.className = 'px-4 py-1.5 rounded-lg text-sm font-medium transition bg-white text-emerald-800 shadow-sm';
        btnPainel.className = 'px-4 py-1.5 rounded-lg text-sm font-medium transition text-white hover:bg-emerald-600';
    } else {
        secaoGestao.classList.add('hidden');
        secaoPainel.classList.remove('hidden');
        btnPainel.className = 'px-4 py-1.5 rounded-lg text-sm font-medium transition bg-white text-emerald-800 shadow-sm';
        btnGestao.className = 'px-4 py-1.5 rounded-lg text-sm font-medium transition text-white hover:bg-emerald-600';
        carregarListaChamadaSelect();
    }
}

async function carregarPacientes() {
    try {
        const response = await fetch('/api/pacientes');
        const pacientes = await response.json();
        
        const tbody = document.getElementById('patient-list');
        const totalCount = document.getElementById('total-count');
        tbody.innerHTML = '';
        totalCount.textContent = `${pacientes.length} registros`;

        if (pacientes.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-center py-6 text-slate-400">Nenhum paciente cadastrado no banco.</td></tr>`;
            return;
        }

        pacientes.forEach(p => {
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-slate-50/50';

            let badgeColor = 'bg-slate-100 text-slate-700';
            if (p.status === 'Estável') badgeColor = 'bg-emerald-50 text-emerald-700';
            if (p.status === 'Em Acompanhamento') badgeColor = 'bg-amber-50 text-amber-700';
            if (p.status === 'Urgente') badgeColor = 'bg-rose-50 text-rose-700';

            tr.innerHTML = `
                <td class="py-3 px-4 font-medium text-slate-900">${p.nome}<br><span class="text-xs text-slate-400 font-normal">${p.telefone}</span></td>
                <td class="py-3 px-4 text-slate-600">${p.idade} anos (${p.genero})</td>
                <td class="py-3 px-4 text-slate-600">${p.condicao}</td>
                <td class="py-3 px-4"><span class="px-2.5 py-1 text-xs font-medium rounded-full ${badgeColor}">${p.status}</span></td>
                <td class="py-3 px-4 text-right space-x-2">
                    <button onclick="chamarPaciente(${p.id}, '${p.nome}')" title="Chamar no Painel" class="text-emerald-600 hover:text-emerald-800 p-1 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition">
                        <i data-lucide="megaphone" class="w-4 h-4"></i>
                    </button>
                    <button onclick="deletarPaciente(${p.id})" title="Excluir" class="text-slate-400 hover:text-rose-600 p-1 rounded-lg transition">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        lucide.createIcons();
    } catch (error) {
        console.error('Erro ao carregar pacientes:', error);
    }
}

async function deletarPaciente(id) {
    if (confirm('Deseja realmente remover este registro?')) {
        try {
            const response = await fetch(`/api/pacientes/${id}`, { method: 'DELETE' });
            if (response.ok) carregarPacientes();
        } catch (error) {
            console.error('Erro:', error);
        }
    }
}

async function carregarListaChamadaSelect() {
    try {
        const response = await fetch('/api/pacientes');
        const pacientes = await response.json();
        const container = document.getElementById('lista-chamada-select');
        container.innerHTML = '';

        if (pacientes.length === 0) {
            container.innerHTML = `<p class="text-sm text-slate-400">Cadastre pacientes para poder chamá-los.</p>`;
            return;
        }

        pacientes.forEach(p => {
            const div = document.createElement('div');
            div.className = 'flex justify-between items-center bg-slate-50 border border-slate-100 p-3 rounded-xl';
            div.innerHTML = `
                <div>
                    <p class="font-medium text-slate-900 text-sm">${p.nome}</p>
                    <span class="text-xs text-slate-400">${p.condicao}</span>
                </div>
                <button onclick="chamarPaciente(${p.id}, '${p.nome}')" class="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition">Chamar</button>
            `;
            container.appendChild(div);
        });
    } catch (error) {
        console.error('Erro:', error);
    }
}

// ALTERAÇÃO: Toca o som de aeroporto e em seguida sintetiza a voz chamando o nome do paciente
function tocarCampainhaEFalar(nomePaciente) {
    try {
        const audio = new Audio('https://orangefreesounds.com/wp-content/uploads/2026/08/Airport-announcement-sound-effect.mp3');
        audio.volume = 1.0;
        
        audio.play().then(() => {
            // Assim que o som de aeroporto terminar (ou após um pequeno delay estratégico), fala o nome
            audio.onended = () => {
                falarNome(nomePaciente);
            };
        }).catch(error => {
            console.log('Reprodução de áudio bloqueada pelo navegador. Clique na página para liberar.');
            falarNome(nomePaciente); // Tenta falar mesmo se o som falhar
        });
    } catch (e) {
        console.error('Erro ao executar o som de aeroporto:', e);
        falarNome(nomePaciente);
    }
}

// Função auxiliar de síntese de voz (SpeechSynthesis do Navegador) com tom de anúncio
function falarNome(nome) {
    if ('speechSynthesis' in window) {
        // Cancela falas anteriores para evitar acúmulo
        window.speechSynthesis.cancel();

        const textoMensagem = `Atenção, paciente ${nome}, dirigir-se ao consultório.`;
        const utterance = new SpeechSynthesisUtterance(textoMensagem);
        utterance.lang = 'pt-BR';
        utterance.rate = 0.95; // Velocidade ligeiramente pausada, estilo aeroporto
        utterance.pitch = 1.0;

        window.speechSynthesis.speak(utterance);
    }
}

async function chamarPaciente(pacienteId, nomePaciente) {
    try {
        const response = await fetch('/api/atendimento/chamar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pacienteId })
        });
        if (response.ok) {
            tocarCampainhaEFalar(nomePaciente); // Aciona o som de aeroporto e chama pelo nome
            mudarAba('painel');
            atualizarPainel();
        }
    } catch (error) {
        console.error('Erro ao chamar paciente:', error);
    }
}

let ultimaSenhaChamada = null;

async function atualizarPainel() {
    try {
        const response = await fetch('/api/atendimento/painel');
        const historico = await response.json();

        if (historico.length > 0) {
            const atual = historico[0];
            
            // Se houver uma nova senha inserida por outro meio externo no painel, dispara o som/voz também
            if (ultimaSenhaChamada !== null && ultimaSenhaChamada !== atual.senha) {
                tocarCampainhaEFalar(atual.nome);
            }
            ultimaSenhaChamada = atual.senha;

            document.getElementById('painel-senha').textContent = atual.senha;
            document.getElementById('painel-nome').textContent = atual.nome;

            const ultimasContainer = document.getElementById('ultimas-chamadas');
            ultimasContainer.innerHTML = '';
            
            historico.slice(1).forEach(h => {
                const badge = document.createElement('div');
                badge.className = 'bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300';
                badge.innerHTML = `<span class="text-emerald-400 font-bold">${h.senha}</span> - ${h.nome}`;
                ultimasContainer.appendChild(badge);
            });
        }
    } catch (error) {
        console.error('Erro ao atualizar painel:', error);
    }
}

function iniciarRelogio() {
    setInterval(() => {
        const agora = new Date();
        document.getElementById('relogio').textContent = agora.toLocaleTimeString('pt-BR');
    }, 1000);
}