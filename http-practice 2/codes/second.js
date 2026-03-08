// Функция для выполнения fetch-запроса с ограничением по времени 
async function fetchWithTimeout(url, timeoutMs = 4000) {
    // Создаём контроллер для возможности отмены запроса
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), timeoutMs);

    try {
        // Выводим информацию о запросе 
        console.log(`Запрос: ${url} (таймаут ${timeoutMs}мс)`);
        // Выполняем fetch с сигналом отмены
        const res = await fetch(url, { signal: ctrl.signal });
        clearTimeout(id);  // Очищаем таймер, если запрос выполнился вовремя
        // Проверяем статус ответа
        if (!res.ok) throw new Error(res.status);
        // Преобразуем ответ в JSON
        const data = await res.json();
        // Выводим результат (первый продукт или все данные)
        console.log('Успех:', data.products?.[0]?.title || data);
    } catch (err) {
        clearTimeout(id);  // Очищаем таймер в случае ошибки
        // Проверяем тип ошибки
        if (err.name === 'AbortError') {
            console.error(`Таймаут ${timeoutMs}мс`);  // Ошибка отмены по таймауту
        } else {
            console.error('Ошибка:', err.message);  // Другие ошибки
        }
    }
}

// Первый запрос: сервер задержит ответ на 2000мс, таймаут 5000мс - успеет выполниться
fetchWithTimeout('https://dummyjson.com/products?delay=2000&limit=2', 5000);
// Второй запрос: сервер задержит ответ на 6000мс, таймаут 3000мс - НЕ успеет (будет отменён)
fetchWithTimeout('https://dummyjson.com/products?delay=6000&limit=2', 3000);