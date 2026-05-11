const usuariosValidos = [
    { usuario: "mimmarcelo", senha: "Teste123" },
    { usuario: "Eduarda", senha: "dudao" },
    { usuario: "Prof_marina", senha: "marinoka" },
    { usuario: "Débora", senha: "soulinda" },
    { usuario: "Julia", senha: "venenosa" }
];

const SALA_GERAL = "sala_geral";
const SALA_OFICIAL = "sala_oficial";

const nomeSala = {
    [SALA_GERAL]: " Sala Geral - Conversas",
    [SALA_OFICIAL]: "Sala Oficial - Avisos e Estudos"
};


    let usuarioLogado = null;       
    let salaAtual = SALA_GERAL;     


    const areaDinamica = document.getElementById("areaDinamica");
    const logoutContainer = document.getElementById("logoutBotaoArea");


    function obterMensagensDaSala(salaId) {
        const chave = `chat_mensagens_${salaId}`;
        let dados = localStorage.getItem(chave);
        if (dados) {
            try {
                return JSON.parse(dados);
            } catch(e) {
                return [];
            }
        } else {

            if (salaId === SALA_GERAL) {
                return [
                    { autor: "mimmarcelo", texto: "Olá pessoal! Esta é a Sala Geral do nosso chat.", hora: "10:32" },
                    { autor: "Eduarda", texto: "Aeeee, funcionou o sistema!", hora: "10:35" },
                    { autor: "Julia", texto: "Bom dia a todos, vamos conversar sobre o projeto.", hora: "10:40" },
                    { autor: "Débora", texto: "Bom dia Júlia, hoje não querida.", hora: "10:47" }
                ];
            } else {
                return [
                    { autor: "Prof_marina", texto: "Bem vindos à Sala Oficial! Aqui discutiremos as atividades.", hora: "09:15" },
                    { autor: "Julia", texto: "Legal, já começou a troca de ideias.", hora: "09:20" },
                    { autor: "mimmarcelo", texto: "Lembrem-se do prazo de entrega do trabalho!", hora: "09:45" }
                ];
            }
        }
    }

function limparChat() {
    localStorage.removeItem("chat_mensagens_sala_geral");
    localStorage.removeItem("chat_mensagens_sala_oficial");
    alert("Chat limpo!");
    location.reload();
}

function salvarMensagens(salaId, mensagensArray) {
    const chave = `chat_mensagens_${salaId}`;
    localStorage.setItem(chave, JSON.stringify(mensagensArray));
}

function adicionarMensagem(salaId, autor, texto) {
    if (!texto.trim()) return false;
    const msgs = obterMensagensDaSala(salaId);
    const novaMsg = {
        autor: autor,
        texto: texto.trim(),
        hora: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})
    };
        msgs.push(novaMsg);
        salvarMensagens(salaId, msgs);
        return true;
}


function autenticar(usuario, senha) {
    return usuariosValidos.some(u => u.usuario === usuario && u.senha === senha);
}


function getSessao() {
    return localStorage.getItem("sessao_chat_ifrn");
}

function setSessao(usuario) {
    localStorage.setItem("sessao_chat_ifrn", usuario);
    usuarioLogado = usuario;
}

function limparSessao() {
    localStorage.removeItem("sessao_chat_ifrn");
    usuarioLogado = null;
}

function renderizarLogin(erro = "") {
    areaDinamica.innerHTML = `
        <div class="login-box">
            <h3> ACESSO RESTRITO</h3>
            <p>O chat está disponível apenas para usuários cadastrados.</p>
            <form id="formLogin">
                <label>Usuário:</label><br>
                <input type="text" id="userLogin" placeholder="ex: mimmarcelo"><br>
                <label>Senha:</label><br>
                <input type="password" id="passLogin" placeholder="••••••"><br>
                <button type="submit" style="margin-top:12px;">Entrar no Chat</button>
                ${erro ? `<div class="error"> ${erro}</div>` : ""}
            </form>
            <hr>
                <div style="font-size:11px; margin-top:10px;">Usuários: mimmarcelo/Teste123 | ... </div>

        </div>
    `;

    const formLogin = document.getElementById("formLogin");
        if (formLogin) {
            formLogin.addEventListener("submit", (e) => {
                e.preventDefault();
                const usuario = document.getElementById("userLogin").value.trim();
                const senha = document.getElementById("passLogin").value;
                if (autenticar(usuario, senha)) {
                    setSessao(usuario);
                    renderizarChat();
                    atualizarBotaoLogout();
                } else {
                    renderizarLogin("Usuário ou senha inválidos!");
                }
            });
        }
    }

    function renderizarChat() {
        if (!usuarioLogado) return;
        
        const mensagens = obterMensagensDaSala(salaAtual);
        
        let htmlMensagens = "";
        for (let i = 0; i < mensagens.length; i++) {
            const msg = mensagens[i];
            const classeExtra = (msg.autor === usuarioLogado) ? "mensagem-meu" : "";
            htmlMensagens += `
                <div class="mensagem ${classeExtra}">
                    <span class="nome-usuario">${escapeHTML(msg.autor)}</span>
                    <span class="msg-hora">${msg.hora}</span>
                    <div style="margin-top:4px;">${escapeHTML(msg.texto)}</div>
                </div>
            `;
        }
        
        if (mensagens.length === 0) {
            htmlMensagens = "<div style='padding:20px; text-align:center;'>Nenhuma mensagem ainda. Seja o primeiro!</div>";
        }
        
        areaDinamica.innerHTML = `
            <div style="border:1px solid #aaa; background: #fef9e6; padding:8px; margin-bottom:15px;">
                 Conectado como: <strong>${escapeHTML(usuarioLogado)}</strong>
            </div>
            <div class="selecionar-sala">
                <button class="botao-sala ${salaAtual === SALA_GERAL ? 'sala-ativa' : ''}" id="btnSalaGeral">📢 Sala Geral</button>
                <button class="botao-sala ${salaAtual === SALA_OFICIAL ? 'sala-ativa' : ''}" id="btnSalaOficial">🎓 Sala Oficial</button>
            </div>
            <div class="area-mensagens" id="containerMensagens">
                ${htmlMensagens}
            </div>
            <div class="entrada-chat">
                <input type="text" id="novaMsgInput" placeholder="Digite sua mensagem...">
                <button id="btnEnviarMsg">Enviar</button>
            </div>
        `;
        
        const containerMsg = document.getElementById("containerMensagens");
        if (containerMsg) containerMsg.scrollTop = containerMsg.scrollHeight;
        
        const btnGeral = document.getElementById("btnSalaGeral");
        const btnOficial = document.getElementById("btnSalaOficial");
        if (btnGeral) {
            btnGeral.addEventListener("click", () => {
                salaAtual = SALA_GERAL;
                renderizarChat();
            });
        }
        if (btnOficial) {
            btnOficial.addEventListener("click", () => {
                salaAtual = SALA_OFICIAL;
                renderizarChat();
            });
        }
        
        const btnEnviar = document.getElementById("btnEnviarMsg");
        const inputMsg = document.getElementById("novaMsgInput");
        
        function enviarMensagem() {
            const texto = inputMsg.value.trim();
            if (texto === "") return;
            if (adicionarMensagem(salaAtual, usuarioLogado, texto)) {
                const msgsAtualizadas = obterMensagensDaSala(salaAtual);
                let novoHtml = "";
                for (let i = 0; i < msgsAtualizadas.length; i++) {
                    const m = msgsAtualizadas[i];
                    const classeExtra = (m.autor === usuarioLogado) ? "mensagem-meu" : "";
                    novoHtml += `
                        <div class="mensagem ${classeExtra}">
                            <span class="nome-usuario">${escapeHTML(m.autor)}</span>
                            <span class="msg-hora">${m.hora}</span>
                            <div style="margin-top:4px;">${escapeHTML(m.texto)}</div>
                        </div>
                    `;
                }
                if (msgsAtualizadas.length === 0) novoHtml = "<div style='padding:20px; text-align:center;'>Nenhuma mensagem ainda.</div>";
                const containerMsgAtual = document.getElementById("containerMensagens");
                if (containerMsgAtual) {
                    containerMsgAtual.innerHTML = novoHtml;
                    containerMsgAtual.scrollTop = containerMsgAtual.scrollHeight;
                }
                inputMsg.value = "";
                inputMsg.focus();
            }
        }
        
        if (btnEnviar) btnEnviar.addEventListener("click", enviarMensagem);
        if (inputMsg) {
            inputMsg.addEventListener("keypress", (e) => {
                if (e.key === "Enter") enviarMensagem();
            });
        }
    }
    
    function atualizarBotaoLogout() {
        if (usuarioLogado) {
            logoutContainer.innerHTML = `<button id="btnLogoutGlobal">SAIR DO CHAT</button>`;
            const btnLogout = document.getElementById("btnLogoutGlobal");
            if (btnLogout) {
                btnLogout.addEventListener("click", () => {
                    limparSessao();
                    renderizarLogin();
                    atualizarBotaoLogout();
                });
            }
        } else {
            logoutContainer.innerHTML = "";
        }
    }
    
    function escapeHTML(str) {
        if (!str) return "";
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }
    
    function iniciarApp() {
        if (!localStorage.getItem(`chat_mensagens_${SALA_GERAL}`)) {
            const msgsIniciaisGeral = [
                    { autor: "mimmarcelo", texto: "Olá pessoal! Esta é a Sala Geral do nosso chat.", hora: "10:32" },
                    { autor: "Eduarda", texto: "Aeeee, funcionou o sistema!", hora: "10:35" },
                    { autor: "Julia", texto: "Bom dia a todos, vamos conversar sobre o projeto.", hora: "10:40" },
                    { autor: "Débora", texto: "Bom dia Júlia, hoje não querida.", hora: "10:47" }
                ];
            salvarMensagens(SALA_GERAL, msgsIniciaisGeral);
        }
        if (!localStorage.getItem(`chat_mensagens_${SALA_OFICIAL}`)) {
            const msgsIniciaisOficial = [
                    { autor: "Prof_marina", texto: "Bem vindos à Sala Oficial! Aqui discutiremos as atividades.", hora: "09:15" },
                    { autor: "Julia", texto: "Legal, já começou a troca de ideias.", hora: "09:20" },
                    { autor: "mimmarcelo", texto: "Lembrem-se do prazo de entrega do trabalho!", hora: "09:45" }
                ];
            salvarMensagens(SALA_OFICIAL, msgsIniciaisOficial);
        }
        
        const sessao = getSessao();
        if (sessao && usuariosValidos.some(u => u.usuario === sessao)) {
            usuarioLogado = sessao;
            renderizarChat();
            atualizarBotaoLogout();
        } else {
            if (sessao) limparSessao();
            renderizarLogin();
            atualizarBotaoLogout();
        }
    }
    
    iniciarApp();

