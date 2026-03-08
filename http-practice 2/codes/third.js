// Функция для выполнения fetch-запроса с автоматическими повторными попытками при ошибках
async function fetchWithRetry(url, retries = 3, delay = 800) {
    // Цикл с количеством попыток от 1 до retries
    for (let i = 1; i <= retries; i++) {
    try {
    // Выводим номер текущей попытки
    console.log(`Попытка ${i}/${retries}`);
    // Выполняем fetch-запрос
    const res = await fetch(url);
    // Если ответ не успешный
    if (!res.ok) {
    // Если это серверная ошибка (>=500) и это не последняя попытка
    if (res.status >= 500 && i < retries) {
    console.warn(`Сервер ${res.status}, ждём ${delay * i}мс`);
    await new Promise(r => setTimeout(r, delay * i));
    continue;  // Переходим к следующей попытке
    }
    // Если это не серверная ошибка или последняя попытка - выбрасываем ошибку
    throw new Error(res.status);
    }
    // Если ответ успешный - выводим сообщение
    const data = await res.json();
    console.log('Успех на попытке', i);
    return data;  // Возвращаем данные
    } catch (err) {
    // Если это последняя попытка
    if (i === retries) {
    console.error('Все попытки провалились:', err.message);
    throw err;  
    }
    // Если попытки ещё есть - ждём и продолжаем
    console.warn(`Попытка ${i} ошибка:`, err.message, '-> retry');
    await new Promise(r => setTimeout(r, delay * i));
    }
    }
}

// Вызываем функцию с задержкой 1500мс и лимитом 3 продукта
fetchWithRetry('https://dummyjson.com/products?delay=1500&limit=3')
.then(d => console.log(`Получено продуктов:`, d.products.length))  // При успехе
.catch(e => console.error(`Ошибка:`, e));  // При ошибке после всех попыток