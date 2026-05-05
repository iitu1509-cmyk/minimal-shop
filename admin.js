function showTab(tab) {
    document.querySelectorAll('.admin-main > div').forEach(div => div.style.display = 'none');
    document.getElementById(`${tab}Tab`).style.display = 'block';
    if(tab === 'orders') loadOrders();
    if(tab === 'stock') loadStock();
}

async function addProduct() {
    await db.collection('products').add({
        name: document.getElementById('name').value,
        category: document.getElementById('category').value,
        price: parseInt(document.getElementById('price').value),
        size: document.getElementById('size').value,
        quantity: parseInt(document.getElementById('quantity').value),
        discount: parseInt(document.getElementById('discount').value) || 0,
        description: document.getElementById('desc').value,
        image: document.getElementById('image').value,
        createdAt: new Date()
    });
    alert('Товар добавлен!');
}

async function loadOrders() {
    const orders = await db.collection('orders').get();
    document.getElementById('ordersList').innerHTML = `<pre>${JSON.stringify(orders.docs.map(d => d.data()), null, 2)}</pre>`;
}

async function loadStock() {
    const products = await db.collection('products').get();
    let html = '</td><th>Товар</th><th>Остаток</th><tr>';
    products.forEach(p => {
        html += `<tr><td>${p.data().name}</td><td>${p.data().quantity}</td></tr>`;
    });
    html += '</table>';
    document.getElementById('stockList').innerHTML = html;
}