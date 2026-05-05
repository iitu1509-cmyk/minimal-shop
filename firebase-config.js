// ЗАМЕНИТЕ ЭТИ ДАННЫЕ НА СВОИ ИЗ FIREBASE
const firebaseConfig = {
    apiKey: "AIzaSyAs9z5yy1Ntxwb-N95sU3uoiyp-rrVZedA",
    authDomain: "minimal-shop-9cf4b.firebaseapp.com",
    projectId: "minimal-shop-9cf4b",
    storageBucket: "minimal-shop-9cf4b.firebasestorage.app",
    messagingSenderId: "1070476240083",
    appId: "1:1070476240083:web:38bd2f6767b41abf19e026"
};

// Инициализация Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

// Проверка авторизации для админки
async function checkAdminAccess() {
    const user = auth.currentUser;
    if(user && window.location.pathname.includes('admin.html')) {
        const snapshot = await db.collection('employees').where('email', '==', user.email).get();
        if(snapshot.empty && user.email !== 'admin@example.com') {
            alert('У вас нет доступа к админ-панели');
            window.location.href = 'index.html';
        }
    }
}

auth.onAuthStateChanged(() => checkAdminAccess());