// front/js/auth.js
function getToken() {
    return localStorage.getItem('jwt_token');
}

function parseJwt(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch {
        return null;
    }
}

function logout() {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('usuarioId');
    localStorage.removeItem('usuario'); // se houver
    window.location.href = 'login.html';
}

// Redireciona se não estiver logado (exceto em login/registro)
if (!getToken() && !window.location.pathname.endsWith('login.html') && !window.location.pathname.endsWith('registro.html')) {
    window.location.href = 'login.html';
}
