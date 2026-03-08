// Переменная для хранения контроллера текущего запроса
// Позволяет отменить предыдущий запрос, если он ещё выполняется
let controller = null;

// Асинхронная функция для поиска продуктов по запросу
async function searchProducts(query) {
    // Если есть предыдущий запрос - отменяем его
    if (controller) controller.abort();
    // Создаём новый контроллер для нового запроса
    controller = new AbortController();

    try {
        // Выводим в консоль поисковый запрос
        console.log(`Поиск: ${query}`);
        // Выполняем fetch-запрос к API с сигналом отмены
        const res = await fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(query)}&limit=5`, {
            signal: controller.signal // Привязываем сигнал для возможности отмены
        });
        // Если статус ответа не OK - выбрасываем ошибку
        if (!res.ok) throw new Error(res.status);
        // Преобразуем ответ в JSON
        const data = await res.json();
        // Выводим результат и пытаемся получить названия продуктов 
        console.log(`Результат ${query}:`, data.products.map(p => p.title));
    } catch (err) {
        // Если ошибка НЕ из-за отмены запроса - выводим сообщение об ошибке
        if (err.name !== 'AbortError') console.error(`Ошибка ${query}:`, err.message);
    }
}

// debounce задерживает выполнение функции до тех пор, пока с момента последнего вызова не пройдёт указанное время
function debounce(fn, ms = 600) {
    let timer; // Идентификатор таймера
    return (...args) => {
        clearTimeout(timer); // Сбрасываем предыдущий таймер
        // Устанавливаем новый таймер
        timer = setTimeout(() => fn(...args), ms);
    };
}

// Создаём debounce-версию функции поиска с задержкой 700 мс
const debounced = debounce(searchProducts, 700);

// Запланированные вызовы поиска с разными запросами
debounced("phone");                    // Будет отменён следующим вызовом через 200ms
setTimeout(() => debounced("smart"), 200);   // Будет отменён вызовом через 400ms
setTimeout(() => debounced("laptop"), 400);  // Будет отменён вызовом через 1200ms
setTimeout(() => debounced("headphones"), 1200); // Выполнится через 700ms после последнего вызова