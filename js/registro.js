// Lógica para mostrar/esconder o campo de especialidade
document.getElementById("papel").addEventListener("change", function () {
    const papel = this.value;
    const divEspecialidade = document.getElementById("divEspecialidade");
    const selectEspecialidade = document.getElementById("especialidade");

    if (papel === "Profissional") {
        divEspecialidade.style.display = "block";
        selectEspecialidade.setAttribute("required", "required");
    } else {
        divEspecialidade.style.display = "none";
        selectEspecialidade.removeAttribute("required");
        selectEspecialidade.value = ""; // Limpa a seleção
    }
});

// Máscara de CPF
document.getElementById("cpf").addEventListener("input", function () {
    let v = this.value.replace(/\D/g, "");
    v = v.replace(/(\d{3})(\d)/, "$1.$2");
    v = v.replace(/(\d{3})(\d)/, "$1.$2");
    v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    this.value = v;
});

// Máscara de telefone
document.getElementById("telefone").addEventListener("input", function () {
    let v = this.value.replace(/\D/g, "");
    // Formato (XX) XXXX-XXXX ou (XX) XXXXX-XXXX
    if (v.length > 2) {
        v = "(" + v.substring(0, 2) + ") " + v.substring(2);
    }
    if (v.length > 10) {
        v = v.substring(0, 10) + "-" + v.substring(10, 14);
    }
    this.value = v;
});

// Envio para o backend
document.getElementById("formRegistro").addEventListener("submit", async (e) => {
    e.preventDefault();

    const papel = document.getElementById("papel").value;
    const especialidade = document.getElementById("especialidade").value;

    // Validação extra para Profissional
    if (papel === "Profissional" && !especialidade) {
        const msg = document.getElementById("mensagem");
        msg.style.color = "red";
        msg.innerText = "Erro: Selecione uma especialidade para o Profissional.";
        return;
    }

    const dados = {
        nome: document.getElementById("nome").value,
        cpf: document.getElementById("cpf").value,
        dataNascimento: document.getElementById("dataNascimento").value,
        telefone: document.getElementById("telefone").value,
        email: document.getElementById("email").value,
        login: document.getElementById("login").value,
        senha: document.getElementById("senha").value,
        papel: papel,
        // Envia a especialidade apenas se for Profissional, senão envia null
        especialidade: papel === "Profissional" ? especialidade : null
    };

    try {
        const resp = await fetch("http://localhost:8080/usuarios/criar", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados)
        });

        const texto = await resp.text();

        if (!resp.ok) throw new Error(texto);

        const msg = document.getElementById("mensagem");
        msg.style.color = "green";
        msg.innerText = "Conta criada com sucesso! Redirecionando...";

        setTimeout(() => window.location.href = "login.html", 1500);

    } catch (erro) {
        const msg = document.getElementById("mensagem");
        msg.style.color = "red";
        msg.innerText = "Erro: " + erro;
    }
});