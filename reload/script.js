const themeBtn = document.getElementById('themeToggle');
const snowToggle = document.getElementById('snowToggle');
const canvas = document.getElementById('snowCanvas');
const ctx = canvas.getContext('2d');

// Тема
themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    document.body.classList.toggle('light-theme');
    themeBtn.classList.toggle('active');
});

// Снег
let snowActive = false;
let particles = [];

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

class Snowflake {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * -canvas.height;
        this.size = Math.random() * 2 + 1;
        this.speed = Math.random() * 0.7 + 0.2;
        this.opacity = Math.random() * 0.5;
    }
    update() {
        this.y += this.speed;
        if (this.y > canvas.height) this.reset();
    }
    draw() {
        const isDark = document.body.classList.contains('dark-theme');
        ctx.fillStyle = isDark ? `rgba(255,255,255,${this.opacity})` : `rgba(250,93,25,${this.opacity * 0.3})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function animate() {
    if (!snowActive && particles.length === 0) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
}

snowToggle.addEventListener('click', () => {
    snowActive = !snowActive;
    snowToggle.classList.toggle('active');
    if (snowActive) {
        canvas.style.opacity = "1";
        if (particles.length === 0) {
            for(let i = 0; i < 70; i++) particles.push(new Snowflake());
        }
        animate();
    } else {
        canvas.style.opacity = "0";
        setTimeout(() => { particles = []; }, 500);
    }
});

// ========== СИСТЕМА АУТЕНТИФИКАЦИИ ==========

// Инициализация хранилища
function initStorage() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }
    if (!localStorage.getItem('subscriptions')) {
        localStorage.setItem('subscriptions', JSON.stringify([]));
    }
}

initStorage();

// Получить текущего пользователя
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser') || 'null');
}

// Установить текущего пользователя
function setCurrentUser(user) {
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
        localStorage.removeItem('currentUser');
    }
}

// Получить всех пользователей
function getUsers() {
    return JSON.parse(localStorage.getItem('users') || '[]');
}

// Сохранить пользователя
function saveUser(user) {
    const users = getUsers();
    const index = users.findIndex(u => u.username === user.username);
    if (index >= 0) {
        users[index] = user;
    } else {
        users.push(user);
    }
    localStorage.setItem('users', JSON.stringify(users));
}

// Получить подписки пользователя
function getUserSubscriptions(username) {
    const subscriptions = JSON.parse(localStorage.getItem('subscriptions') || '[]');
    return subscriptions.filter(sub => sub.username === username && isSubscriptionActive(sub));
}

// Проверить активна ли подписка
function isSubscriptionActive(subscription) {
    if (subscription.type === 'lifetime' || subscription.type === 'beta') {
        return true;
    }
    if (subscription.type === 'month') {
        const endDate = new Date(subscription.startDate);
        endDate.setMonth(endDate.getMonth() + 1);
        return new Date() < endDate;
    }
    if (subscription.type === 'week') {
        const endDate = new Date(subscription.startDate);
        endDate.setDate(endDate.getDate() + 7);
        return new Date() < endDate;
    }
    return false;
}

// Добавить подписку
function addSubscription(username, type) {
    const subscriptions = JSON.parse(localStorage.getItem('subscriptions') || '[]');
    subscriptions.push({
        username: username,
        type: type,
        startDate: new Date().toISOString()
    });
    localStorage.setItem('subscriptions', JSON.stringify(subscriptions));
}

// Обновить UI в зависимости от авторизации
function updateAuthUI() {
    const currentUser = getCurrentUser();
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    const userName = document.getElementById('userName');
    
    if (currentUser) {
        authButtons.style.opacity = '0';
        authButtons.style.transform = 'translateY(-10px)';
        setTimeout(() => {
            authButtons.classList.add('hidden');
            userMenu.classList.remove('hidden');
            userMenu.style.opacity = '0';
            userMenu.style.transform = 'translateY(-10px)';
            userName.textContent = currentUser.username;
            setTimeout(() => {
                userMenu.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                userMenu.style.opacity = '1';
                userMenu.style.transform = 'translateY(0)';
            }, 10);
        }, 200);
    } else {
        userMenu.style.opacity = '0';
        userMenu.style.transform = 'translateY(-10px)';
        setTimeout(() => {
            userMenu.classList.add('hidden');
            authButtons.classList.remove('hidden');
            authButtons.style.opacity = '0';
            authButtons.style.transform = 'translateY(-10px)';
            setTimeout(() => {
                authButtons.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                authButtons.style.opacity = '1';
                authButtons.style.transform = 'translateY(0)';
            }, 10);
        }, 200);
    }
}

// Модальные окна
const loginModal = document.getElementById('loginModal');
const registerModal = document.getElementById('registerModal');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const cabinetBtn = document.getElementById('cabinetBtn');
const logoutBtn = document.getElementById('logoutBtn');
const subscriptionsBtn = document.getElementById('subscriptionsBtn');
const subscriptionsPage = document.getElementById('subscriptionsPage');
const cabinetPage = document.getElementById('cabinetPage');
const mainContent = document.querySelector('main');

// Открыть модальное окно
function openModal(modal) {
    modal.classList.remove('hidden');
    // Небольшая задержка для применения стилей перед анимацией
    setTimeout(() => {
        modal.classList.add('active');
    }, 10);
}

// Закрыть модальное окно
function closeModal(modal) {
    modal.classList.remove('active');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300); // Ждем завершения анимации
}

// Обработчики кнопок
loginBtn.addEventListener('click', () => openModal(loginModal));
registerBtn.addEventListener('click', () => openModal(registerModal));

// Закрытие модальных окон
document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal');
        closeModal(modal);
    });
});

// Закрытие при клике вне модального окна
loginModal.addEventListener('click', (e) => {
    if (e.target === loginModal) closeModal(loginModal);
});
registerModal.addEventListener('click', (e) => {
    if (e.target === registerModal) closeModal(registerModal);
});

// Переключение между модальными окнами
document.getElementById('switchToRegister').addEventListener('click', (e) => {
    e.preventDefault();
    closeModal(loginModal);
    setTimeout(() => {
        openModal(registerModal);
    }, 300);
});

document.getElementById('switchToLogin').addEventListener('click', (e) => {
    e.preventDefault();
    closeModal(registerModal);
    setTimeout(() => {
        openModal(loginModal);
    }, 300);
});

// Регистрация
document.getElementById('registerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('registerUsername').value.trim();
    const password = document.getElementById('registerPassword').value;
    const passwordConfirm = document.getElementById('registerPasswordConfirm').value;
    const errorDiv = document.getElementById('registerError');
    
    errorDiv.classList.remove('show');
    errorDiv.classList.add('hidden');
    
    if (password !== passwordConfirm) {
        errorDiv.textContent = 'Пароли не совпадают';
        errorDiv.classList.remove('hidden');
        setTimeout(() => errorDiv.classList.add('show'), 10);
        return;
    }
    
    if (password.length < 4) {
        errorDiv.textContent = 'Пароль должен содержать минимум 4 символа';
        errorDiv.classList.remove('hidden');
        setTimeout(() => errorDiv.classList.add('show'), 10);
        return;
    }
    
    const users = getUsers();
    if (users.find(u => u.username === username)) {
        errorDiv.textContent = 'Пользователь с таким логином уже существует';
        errorDiv.classList.remove('hidden');
        setTimeout(() => errorDiv.classList.add('show'), 10);
        return;
    }
    
    const newUser = { username, password };
    saveUser(newUser);
    setCurrentUser(newUser);
    closeModal(registerModal);
    updateAuthUI();
    document.getElementById('registerForm').reset();
});

// Вход
document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');
    
    errorDiv.classList.remove('show');
    errorDiv.classList.add('hidden');
    
    const users = getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    
    if (!user) {
        errorDiv.textContent = 'Неверный логин или пароль';
        errorDiv.classList.remove('hidden');
        setTimeout(() => errorDiv.classList.add('show'), 10);
        return;
    }
    
    setCurrentUser(user);
    closeModal(loginModal);
    updateAuthUI();
    document.getElementById('loginForm').reset();
});

// Выход
logoutBtn.addEventListener('click', () => {
    setCurrentUser(null);
    updateAuthUI();
    showMainContent();
});

// Показать кабинет
cabinetBtn.addEventListener('click', () => {
    showCabinet();
});

// Показать страницу подписок
subscriptionsBtn.addEventListener('click', () => {
    showSubscriptions();
});

// Переход в кабинет со страницы подписок
const goToCabinetFromSubs = document.getElementById('goToCabinetFromSubs');
if (goToCabinetFromSubs) {
    goToCabinetFromSubs.addEventListener('click', () => {
        const currentUser = getCurrentUser();
        if (!currentUser) {
            closeModal(registerModal);
            closeModal(loginModal);
            setTimeout(() => openModal(registerModal), 100);
        } else {
            showCabinet();
        }
    });
}

// Показать главную страницу
function showMainContent() {
    cabinetPage.classList.remove('active');
    subscriptionsPage.classList.remove('active');
    setTimeout(() => {
        cabinetPage.classList.add('hidden');
        subscriptionsPage.classList.add('hidden');
        mainContent.classList.remove('fade-out');
        mainContent.classList.remove('hidden');
    }, 400);
}

// Показать кабинет
function showCabinet() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Войдите в аккаунт для доступа к кабинету');
        return;
    }
    
    mainContent.classList.add('fade-out');
    subscriptionsPage.classList.remove('active');
    setTimeout(() => {
        mainContent.classList.add('hidden');
        subscriptionsPage.classList.add('hidden');
        cabinetPage.classList.remove('hidden');
        document.getElementById('cabinetUsername').textContent = currentUser.username;
        updateSubscriptionsDisplay();
        // Активируем анимацию появления кабинета
        setTimeout(() => {
            cabinetPage.classList.add('active');
        }, 10);
    }, 400);
}

// Показать страницу подписок
function showSubscriptions() {
    mainContent.classList.add('fade-out');
    cabinetPage.classList.remove('active');
    setTimeout(() => {
        mainContent.classList.add('hidden');
        cabinetPage.classList.add('hidden');
        subscriptionsPage.classList.remove('hidden');
        // Активируем анимацию появления
        setTimeout(() => {
            subscriptionsPage.classList.add('active');
        }, 10);
    }, 400);
}

// Обновить отображение подписок
function updateSubscriptionsDisplay() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const subscriptions = getUserSubscriptions(currentUser.username);
    const container = document.getElementById('activeSubscriptions');
    
    const subscriptionNames = {
        'lifetime': 'Lifetime - 500₽',
        'month': 'Месяц - 150₽',
        'week': 'Неделя - 50₽',
        'beta': 'Beta - 600₽ (навсегда)'
    };
    
    if (subscriptions.length === 0) {
        container.innerHTML = '<p class="text-mute">Нет активных подписок</p>';
    } else {
        // Очищаем контейнер перед добавлением новых элементов
        container.innerHTML = '';
        subscriptions.forEach((sub, index) => {
            const endDate = (sub.type === 'month' || sub.type === 'week') 
                ? new Date(sub.startDate).toLocaleDateString('ru-RU') 
                : 'Навсегда';
            const item = document.createElement('div');
            item.className = 'subscription-item';
            item.style.opacity = '0';
            item.style.transform = 'translateX(-20px)';
            item.innerHTML = `
                <div>
                    <div class="subscription-name">${subscriptionNames[sub.type]}</div>
                    <div class="subscription-status subscription-active">Активна до: ${endDate}</div>
                </div>
            `;
            container.appendChild(item);
            // Анимация появления с задержкой
            setTimeout(() => {
                item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                item.style.opacity = '1';
                item.style.transform = 'translateX(0)';
            }, index * 100 + 50);
        });
    }
}

// Активация ключа
// База валидных ключей (в реальности это должно быть на сервере)
const validKeys = {
    'RELOAD-A1B2-C3D4-E5F6': { type: 'lifetime', price: 500, used: false },
    'RELOAD-X9Y8-Z7W6-V5U4': { type: 'month', price: 150, used: false },
    'RELOAD-M1N2-O3P4-Q5R6': { type: 'week', price: 50, used: false },
    'RELOAD-K7L8-M9N0-P1Q2': { type: 'beta', price: 600, used: false },
    'RELOAD-T3S4-R5E6-L7O8': { type: 'lifetime', price: 500, used: false }
};

// Получить использованные ключи
function getUsedKeys() {
    return JSON.parse(localStorage.getItem('usedKeys') || '[]');
}

// Пометить ключ как использованный
function markKeyAsUsed(key) {
    const usedKeys = getUsedKeys();
    if (!usedKeys.includes(key)) {
        usedKeys.push(key);
        localStorage.setItem('usedKeys', JSON.stringify(usedKeys));
    }
}

// Проверить формат ключа
function isValidKeyFormat(key) {
    const pattern = /^RELOAD-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
    return pattern.test(key);
}

document.getElementById('keyForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Войдите в аккаунт');
        return;
    }
    
    let key = document.getElementById('activationKey').value.trim().toUpperCase();
    const errorDiv = document.getElementById('keyError');
    const successDiv = document.getElementById('keySuccess');
    
    errorDiv.classList.remove('show');
    errorDiv.classList.add('hidden');
    successDiv.classList.remove('show');
    successDiv.classList.add('hidden');
    
    // Проверка формата
    if (!isValidKeyFormat(key)) {
        errorDiv.textContent = 'Неверный формат ключа. Используйте формат: RELOAD-XXXX-XXXX-XXXX';
        errorDiv.classList.remove('hidden');
        setTimeout(() => errorDiv.classList.add('show'), 10);
        return;
    }
    
    // Проверка существования ключа
    const keyInfo = validKeys[key];
    if (!keyInfo) {
        errorDiv.textContent = 'Неверный ключ активации';
        errorDiv.classList.remove('hidden');
        setTimeout(() => errorDiv.classList.add('show'), 10);
        return;
    }
    
    // Проверка, не использован ли ключ
    const usedKeys = getUsedKeys();
    if (usedKeys.includes(key)) {
        errorDiv.textContent = 'Этот ключ уже был использован';
        errorDiv.classList.remove('hidden');
        setTimeout(() => errorDiv.classList.add('show'), 10);
        return;
    }
    
    // Проверяем, нет ли уже такой подписки
    const existingSubs = getUserSubscriptions(currentUser.username);
    if (existingSubs.find(sub => sub.type === keyInfo.type)) {
        if (keyInfo.type === 'lifetime' || keyInfo.type === 'beta') {
            errorDiv.textContent = 'У вас уже есть эта подписка';
            errorDiv.classList.remove('hidden');
            setTimeout(() => errorDiv.classList.add('show'), 10);
            return;
        }
    }
    
    // Активируем подписку и помечаем ключ как использованный
    addSubscription(currentUser.username, keyInfo.type);
    markKeyAsUsed(key);
    successDiv.textContent = `Подписка успешно активирована!`;
    successDiv.classList.remove('hidden');
    setTimeout(() => {
        successDiv.classList.add('show');
        document.getElementById('activationKey').value = '';
    }, 10);
    updateSubscriptionsDisplay();
    
    setTimeout(() => {
        successDiv.classList.remove('show');
        setTimeout(() => successDiv.classList.add('hidden'), 300);
    }, 3000);
});

// Скачать лаунчер
document.getElementById('downloadLauncher').addEventListener('click', () => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Войдите в аккаунт');
        return;
    }
    
    const subscriptions = getUserSubscriptions(currentUser.username);
    if (subscriptions.length === 0) {
        alert('Для скачивания лаунчера нужна активная подписка');
        return;
    }
    
    // Здесь будет ссылка на скачивание
    alert('Лаунчер будет доступен для скачивания позже');
});

// Навигация домой
document.getElementById('homeLink').addEventListener('click', (e) => {
    e.preventDefault();
    showMainContent();
});

// Копирование тестовых ключей
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('test-key-code')) {
        const key = e.target.textContent;
        navigator.clipboard.writeText(key).then(() => {
            const originalText = e.target.textContent;
            e.target.textContent = 'Скопировано!';
            e.target.style.background = 'rgba(34, 197, 94, 0.2)';
            setTimeout(() => {
                e.target.textContent = originalText;
                e.target.style.background = '';
            }, 2000);
        });
    }
});

// Инициализация при загрузке
updateAuthUI();