auth.onAuthStateChanged(async user => {
    if(user) {
        document.getElementById('authForm').style.display = 'none';
        document.getElementById('userInfo').style.display = 'block';
        document.getElementById('userInfo').innerHTML = `
            <p>Добро пожаловать, ${user.email}!</p>
            <button onclick="logout()">Выйти</button>
        `;
    }
});

async function login() {
    await auth.signInWithEmailAndPassword(
        document.getElementById('email').value,
        document.getElementById('password').value
    );
    alert('Успешный вход!');
    location.reload();
}

async function register() {
    await auth.createUserWithEmailAndPassword(
        document.getElementById('email').value,
        document.getElementById('password').value
    );
    alert('Регистрация успешна!');
}

function logout() {
    auth.signOut();
    location.reload();
}