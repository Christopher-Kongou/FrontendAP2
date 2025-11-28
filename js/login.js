// front/js/login.js
document.getElementById("formLogin").addEventListener("submit", async (e) => {
    e.preventDefault();

    const dados = {
        login: document.getElementById("login").value,
        senha: document.getElementById("senha").value
    };

    try {
        // Ajuste a URL se necessário: /auth/login ou /usuarios/login
        const resp = await fetch("http://localhost:8080/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados)
        });

        if (!resp.ok) {
            const txt = await resp.text();
            throw new Error(txt || 'Erro no login');
        }

        const json = await resp.json();
        // backend deve responder: { token: "...", usuario: { usuario_id: ..., tipo_usuario: "...", nome: ... } }
        if (json.erro) {
            throw new Error(json.erro);
        }

        const token = json.token;
        const usuario = json.usuario || {};

        // Salva token e id do usuário consistentemente
        localStorage.setItem('jwt_token', token);
        if (usuario.usuario_id !== undefined) {
            localStorage.setItem('usuarioId', usuario.usuario_id);
        } else if (usuario.usuarioId !== undefined) {
            localStorage.setItem('usuarioId', usuario.usuarioId);
        }

        // Também salva um objeto usuário legível (opcional)
        localStorage.setItem('usuario', JSON.stringify(usuario));

        // Mensagem de sucesso e redirecionamento por tipo
        document.getElementById("mensagem").innerText = "Login bem-sucedido!";
        document.getElementById("mensagem").style.color = "green";

        // redireciona dependendo do tipo (Paciente / Profissional)
        setTimeout(() => {
            const tipo = usuario.tipo_usuario || usuario.papel || "";
            if (tipo.toLowerCase().includes("profissional") || tipo.toLowerCase().includes("medico") ) {
                window.location.href = "medico/dashboard.html";
            } else {
                // default -> paciente
                window.location.href = "paciente/dashboard.html";
            }
        }, 700);

    } catch (err) {
        document.getElementById("mensagem").innerText = "Erro: " + (err.message || err);
        document.getElementById("mensagem").style.color = "red";
    }
});
