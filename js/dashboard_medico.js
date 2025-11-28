const token = localStorage.getItem("jwt_token");

// Verifica autenticação e carrega dados do médico
if (!token) {
    window.location.href = "../login.html";
} else {
    const dados = parseJwt(token);
    document.getElementById("nomeMedico").innerText = dados.sub || "Médico";
    document.getElementById("especialidadeMedico").innerText = dados.especialidade || "Não informada";
}

const listaAtendimentosDiv = document.getElementById("listaAtendimentos");
const mensagem = document.getElementById("mensagem");

// =================================================================
// Lógica de Atendimentos
// =================================================================

async function carregarAtendimentos() {
    listaAtendimentosDiv.innerHTML = "<p>Carregando atendimentos...</p>";
    mensagem.innerText = "";

    try {
        const resp = await fetch("http://localhost:8080/atendimentos/hoje", {
            headers: { "Authorization": "Bearer " + token }
        });

        if (!resp.ok) {
            const txt = await resp.text();
            throw new Error(txt || "Erro ao buscar atendimentos");
        }

        const lista = await resp.json();
        listaAtendimentosDiv.innerHTML = "";

        if (lista.length === 0) {
            listaAtendimentosDiv.innerHTML = "<p>Nenhum atendimento marcado para hoje.</p>";
            return;
        }

        lista.forEach(item => {
            const atendimentoItem = document.createElement("div");
            atendimentoItem.classList.add("consulta-item"); // Reutilizando o estilo de item

            atendimentoItem.innerHTML = `
                <strong>Paciente: ${item.paciente}</strong>
                <span>Horário: ${item.horario}</span>
                <span>Status: ${item.status || 'Agendado'}</span>
                <div class="consulta-actions">
                    <button onclick="confirmar(${item.id})">Confirmar</button>
                    <button onclick="cancelar(${item.id})" class="btn-cancelar">Cancelar</button>
                </div>
            `;
            listaAtendimentosDiv.appendChild(atendimentoItem);
        });

    } catch (err) {
        mensagem.innerText = "Erro ao carregar atendimentos: " + (err.message || err);
        mensagem.style.color = "red";
        listaAtendimentosDiv.innerHTML = "<p>Não foi possível carregar os atendimentos.</p>";
    }
}

async function confirmar(id) {
    try {
        const resp = await fetch(`http://localhost:8080/atendimentos/confirmar/${id}`, {
            method: "PUT",
            headers: { "Authorization": "Bearer " + token }
        });

        if (!resp.ok) {
            const txt = await resp.text();
            throw new Error(txt || "Erro ao confirmar atendimento");
        }

        mensagem.innerText = "Atendimento confirmado com sucesso!";
        mensagem.style.color = "green";
        carregarAtendimentos();
    } catch (err) {
        mensagem.innerText = "Erro ao confirmar: " + (err.message || err);
        mensagem.style.color = "red";
    }
}

async function cancelar(id) {
    if (!confirm("Tem certeza que deseja cancelar este atendimento?")) return;

    try {
        const resp = await fetch(`http://localhost:8080/atendimentos/cancelar/${id}`, {
            method: "PUT",
            headers: { "Authorization": "Bearer " + token }
        });

        if (!resp.ok) {
            const txt = await resp.text();
            throw new Error(txt || "Erro ao cancelar atendimento");
        }

        mensagem.innerText = "Atendimento cancelado com sucesso!";
        mensagem.style.color = "green";
        carregarAtendimentos();
    } catch (err) {
        mensagem.innerText = "Erro ao cancelar: " + (err.message || err);
        mensagem.style.color = "red";
    }
}

// =================================================================
// Lógica do Painel de Médicos (Reutilizado)
// =================================================================

const painelMedicos = document.getElementById("painelMedicos");
const listaMedicosDiv = document.getElementById("listaMedicos");
const toggleIcon = document.getElementById("toggleIcon");

function togglePainelMedicos() {
    const isOpen = painelMedicos.classList.toggle("open");
    toggleIcon.innerText = isOpen ? "▼" : "▲";

    if (isOpen && listaMedicosDiv.children.length === 0) {
        carregarListaMedicos();
    }
}

async function carregarListaMedicos() {
    listaMedicosDiv.innerHTML = "<p>Carregando...</p>";
    try {
        // O endpoint /profissionais é o mais provável, mas o front-end original usava /medicos
        const resp = await fetch("http://localhost:8080/profissionais", {
            headers: { "Authorization": "Bearer " + token }
        });

        if (!resp.ok) {
            const txt = await resp.text();
            throw new Error(txt || "Erro ao buscar profissionais");
        }

        const medicos = await resp.json();
        listaMedicosDiv.innerHTML = "";

        if (medicos.length === 0) {
            listaMedicosDiv.innerHTML = "<p>Nenhum profissional de saúde encontrado.</p>";
            return;
        }

        medicos.forEach(m => {
            const item = document.createElement("div");
            item.classList.add("medico-item");
            item.innerHTML = `
                <strong>${m.nome}</strong>
                <span>${m.especialidade || 'Especialidade não informada'}</span>
            `;
            listaMedicosDiv.appendChild(item);
        });

    } catch (err) {
        listaMedicosDiv.innerHTML = `<p style="color:red;">Erro ao carregar profissionais: ${err.message || err}</p>`;
    }
}

// =================================================================
// Inicialização
// =================================================================

// Carrega os atendimentos ao iniciar
carregarAtendimentos();
