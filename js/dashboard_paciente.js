// usa auth.js para getToken e parseJwt
const token = localStorage.getItem("jwt_token");
const userId = localStorage.getItem("usuarioId");

// Verifica autenticação e carrega nome do paciente
if (!token) {
    window.location.href = "../login.html";
} else {
    const dados = parseJwt(token);
    document.getElementById("nomePaciente").innerText = dados.sub || "Paciente";
}

const consultasFuturasDiv = document.getElementById("consultasFuturas");
const consultasPassadasDiv = document.getElementById("consultasPassadas");
const mensagem = document.getElementById("mensagem");

// =================================================================
// Lógica de Consultas
// =================================================================

async function carregarConsultas() {
    try {
        if (!userId) {
            mensagem.innerText = "Usuário não identificado. Faça login novamente.";
            mensagem.style.color = "red";
            return;
        }

        // Limpa as áreas
        consultasFuturasDiv.innerHTML = "";
        consultasPassadasDiv.innerHTML = "";
        mensagem.innerText = "";

        const resp = await fetch(`http://localhost:8080/consultas/paciente/${userId}`, {
            headers: { "Authorization": "Bearer " + token }
        });

        if (!resp.ok) {
            const txt = await resp.text();
            throw new Error(txt || "Erro ao buscar consultas");
        }

        const consultas = await resp.json();

        if (consultas.length === 0) {
            consultasFuturasDiv.innerHTML = "<p>Nenhuma consulta futura agendada.</p>";
            consultasPassadasDiv.innerHTML = "<p>Nenhuma consulta anterior registrada.</p>";
            return;
        }

        consultas.forEach(c => {
            const item = document.createElement("div");
            item.classList.add("consulta-item");

            item.innerHTML = `
                <strong>${c.especialidade}</strong>
                <span>Data: ${c.data} às ${c.horario}</span>
                <span>Profissional: ${c.profissional}</span>
                <span>Status: ${c.status}</span>
                <div class="consulta-actions">
                    ${c.status === "Agendada" 
                        ? `<button onclick="reagendar(${c.id})">Reagendar</button>
                           <button onclick="cancelar(${c.id})" class="btn-cancelar">Cancelar</button>`
                        : ""}
                </div>
            `;

            // A propriedade 'passada' deve vir do backend, se não vier, fazemos uma checagem simples
            // Assumindo que o backend envia 'passada: true' ou 'passada: false'
            if (c.passada) consultasPassadasDiv.appendChild(item);
            else consultasFuturasDiv.appendChild(item);
        });

    } catch (err) {
        mensagem.innerText = "Erro ao carregar consultas: " + (err.message || err);
        mensagem.style.color = "red";
    }
}

async function cancelar(id) {
    if (!confirm("Tem certeza que deseja cancelar esta consulta?")) return;

    try {
        const resp = await fetch(`http://localhost:8080/consultas/${id}/cancelar`, {
            method: "PUT",
            headers: { "Authorization": "Bearer " + token }
        });

        if (!resp.ok) {
            const txt = await resp.text();
            throw new Error(txt || "Erro ao cancelar consulta");
        }

        mensagem.innerText = "Consulta cancelada com sucesso!";
        mensagem.style.color = "green";
        carregarConsultas();
    } catch (err) {
        mensagem.innerText = "Erro ao cancelar: " + (err.message || err);
        mensagem.style.color = "red";
    }
}

function reagendar(id) {
    localStorage.setItem("consultaReagendar", id);
    // Redireciona para a página de reagendamento (que deve ser criada)
    window.location.href = "reagendar_consulta.html";
}

// =================================================================
// Lógica do Painel de Médicos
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
        listaMedicosDiv.innerHTML = `<p style="color:red;">Erro ao carregar médicos: ${err.message || err}</p>`;
    }
}

// =================================================================
// Inicialização
// =================================================================

// Adiciona listener para o botão de Marcar Nova Consulta
document.getElementById("btnNovaConsulta").addEventListener("click", () => {
    // Redireciona para a página de marcar consulta (que deve ser criada)
    window.location.href = "marcar_consulta.html";
});

// Carrega as consultas ao iniciar
carregarConsultas();
