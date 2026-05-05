// Загрузка товаров
async function loadProducts() {
    const snapshot = await db.collection('products').get();
    const clothes = [], beauty = [], accessories = [];
    
    snapshot.forEach(doc => {
        const product = {id: doc.id, ...doc.data()};
        if(product.category === 'Одежда') clothes.push(product);
        else if(product.category === 'Косметика') beauty.push(product);
        else if(product.category === 'Аксессуары') accessories.push(product);
        
        // Тренды
        if(product.trending) {
            document.getElementById('trendingGrid').innerHTML += createProductCard(product);
        }
        // Скидки
        if(product.discount > 0) {
            document.getElementById('dealsGrid').innerHTML += createProductCard(product);
        }
    });
    
    renderProducts('clothesGrid', clothes);
    renderProducts('beautyGrid', beauty);
    renderProducts('accessoriesGrid', accessories);
}

function renderProducts(elementId, products) {
    const container = document.getElementById(elementId);
    if(!container) return;
    container.innerHTML = products.map(p => createProductCard(p)).join('');
}

function createProductCard(product) {
    const finalPrice = product.price * (100 - (product.discount || 0)) / 100;
    return `
        <div class="product-card" onclick="showProduct('${product.id}')">
            <img src="${product.image || 'https://via.placeholder.com/300'}" class="product-image">
            <div class="product-info">
                <div class="product-title">${product.name}</div>
                <div class="product-price">
                    ${finalPrice.toLocaleString()} ₸
                    ${product.discount ? `<old>${product.price.toLocaleString()} ₸</old>` : ''}
                </div>
                <div>📏 ${product.size || 'Универсальный'}</div>
                <div>📦 В наличии: ${product.quantity} шт.</div>
                <button onclick="addToCart('${product.id}'); event.stopPropagation();">🛒 В корзину</button>
            </div>
        </div>
    `;
}

// Корзина
let cart = JSON.parse(localStorage.getItem('cart') || '[]');

function addToCart(productId) {
    cart.push(productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    alert('✅ Товар добавлен в корзину!');
}

function updateCartCount() {
    const counter = document.getElementById('cartCount');
    if(counter) counter.innerText = cart.length;
}

function openCart() {
    const modal = document.getElementById('cartModal');
    const content = document.getElementById('cartContent');
    const deliveryForm = document.getElementById('deliveryForm');
    
    if(cart.length === 0) {
        content.innerHTML = '<p>Корзина пуста 🛒</p>';
        deliveryForm.style.display = 'none';
    } else {
        deliveryForm.style.display = 'block';
        content.innerHTML = '<ul>' + cart.map((id, i) => `<li>Товар #${i+1}</li>`).join('') + '</ul>';
    }
    
    modal.style.display = 'block';
}

// Отправка заказа в Telegram
async function sendOrderToTelegram() {
    const user = auth.currentUser;
    let userData = {};
    
    if(user) {
        const userDoc = await db.collection('users').doc(user.uid).get();
        userData = userDoc.data() || {};
    }
    
    const name = document.getElementById('deliveryName')?.value || userData.name || 'Не указано';
    const phone = document.getElementById('deliveryPhone')?.value || userData.phone || 'Не указан';
    const address = document.getElementById('deliveryAddress')?.value || userData.address || 'Не указан';
    const city = document.getElementById('deliveryCity')?.value || 'Алматы';
    
    let cartDetails = '';
    for(let itemId of cart) {
        const doc = await db.collection('products').doc(itemId).get();
        if(doc.exists) {
            const p = doc.data();
            cartDetails += `\n• ${p.name} - ${p.price} ₸`;
        }
    }
    
    const message = `🛍️ НОВЫЙ ЗАКАЗ!\n\nТовары:${cartDetails}\n\n👤 Имя: ${name}\n📞 Телефон: ${phone}\n📍 Город: ${city}\n🏠 Адрес: ${address}\n\n📅 ${new Date().toLocaleString()}`;
    
    await fetch(`https://api.telegram.org/bot${window.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            chat_id: window.TELEGRAM_CHAT_ID,
            text: message
        })
    });
    
    alert('✅ Заказ отправлен! Продавец свяжется с вами.');
    cart = [];
    localStorage.setItem('cart', '[]');
    updateCartCount();
    document.getElementById('cartModal').style.display = 'none';
}

// Отзывы
async function submitReview() {
    if(!auth.currentUser) {
        alert('Войдите в аккаунт, чтобы оставить отзыв');
        return;
    }
    
    await db.collection('reviews').add({
        userId: auth.currentUser.uid,
        productId: document.getElementById('reviewProduct')?.value || 'all',
        rating: 5,
        text: document.getElementById('reviewText')?.value,
        date: new Date()
    });
    
    alert('Спасибо за отзыв!');
    document.getElementById('reviewModal').style.display = 'none';
    location.reload();
}

// Показать товар
async function showProduct(productId) {
    const doc = await db.collection('products').doc(productId).get();
    const p = doc.data();
    const content = document.getElementById('productModalContent');
    content.innerHTML = `
        <h2>${p.name}</h2>
        <img src="${p.image}" style="width:100%; border-radius:12px; margin:1rem 0;">
        <p>${p.description || 'Нет описания'}</p>
        <p>💰 Цена: ${p.price} ₸</p>
        <p>📏 Размер: ${p.size || 'Универсальный'}</p>
        <p>📦 В наличии: ${p.quantity} шт.</p>
        <button onclick="addToCart('${productId}')">Добавить в корзину</button>
    `;
    document.getElementById('productModal').style.display = 'block';
}

// Закрытие модалок
document.querySelectorAll('.close').forEach(btn => {
    btn.onclick = function() {
        this.closest('.modal').style.display = 'none';
    };
});

// Инициализация
loadProducts();
updateCartCount();