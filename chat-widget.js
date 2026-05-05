// Чат с продавцом
window.TELEGRAM_BOT_TOKEN = '8682714370:AAFHh1S5E3-OC_UGy4yTML3WpCLFFdzu6ao';
window.TELEGRAM_CHAT_ID = '5120368096';

// Создаём виджет
setTimeout(() => {
    const btn = document.createElement('div');
    btn.innerHTML = '💬 Чат с продавцом';
    btn.style.cssText = `
        position: fixed; bottom: 20px; right: 20px;
        background: #1a1a1a; color: white; padding: 12px 20px;
        border-radius: 30px; cursor: pointer; z-index: 999;
        font-family: 'Inter', sans-serif; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    
    btn.onclick = () => {
        const msg = prompt('Введите ваше сообщение продавцу:');
        if(msg && msg.trim()) {
            fetch(`https://api.telegram.org/bot${window.TELEGRAM_BOT_TOKEN}/sendMessage`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    chat_id: window.TELEGRAM_CHAT_ID,
                    text: `👤 Сообщение от клиента:\n\n${msg}\n\n📅 ${new Date().toLocaleString()}`
                })
            });
            alert('Сообщение отправлено! Продавец ответит в ближайшее время.');
        }
    };
    
    document.body.appendChild(btn);
}, 1000);