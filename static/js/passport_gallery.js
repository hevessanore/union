// Логика карточки товара: галерея, выбор цвета, выбор длины/варианта.
// Все данные приходят из <script type="application/json" id="g-data"> в шаблоне.

document.addEventListener('DOMContentLoaded', function () {
    var dataEl = document.getElementById('g-data');
    if (!dataEl) return;
    var data;
    try {
        data = JSON.parse(dataEl.textContent);
    } catch (e) {
        return;
    }

    var imgEl = document.querySelector('.passport-image');
    var baseImage = imgEl ? imgEl.dataset.baseImage : '';
    var thumbsBox = document.getElementById('g-thumbs');
    var counter = document.getElementById('g-counter');

    var currentColor = data.currentColor;
    var currentVariantKey = data.firstVariantKey || null;
    var current = 0;

    // Путь фото выбранного цвета ДЛЯ ЗАКАЗА: путь из данных (img/...),
    // не URL и не чертёж — корзина сама обернёт его через url_for.
    function colorPhotoPath() {
        if (data.colorPaths && data.colorPaths[currentColor]) {
            return data.colorPaths[currentColor];
        }
        return data.basePath || '';
    }

    // Чертежи текущего варианта (длины); нет своих — общие из gallery_extra
    function extrasFor() {
        if (currentVariantKey && data.variants[currentVariantKey] && data.variants[currentVariantKey].length) {
            return data.variants[currentVariantKey];
        }
        return data.extras;
    }

    // Слайды цвета: его фото (или общая) + чертежи текущего варианта
    function slidesFor(slug) {
        var own = (data.colors && data.colors[slug]) ? data.colors[slug] : [data.base];
        return own.concat(extrasFor());
    }

    function renderThumbs(slides) {
        thumbsBox.innerHTML = '';
        slides.forEach(function (src, k) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'g-thumb' + (k === current ? ' active' : '');
            b.title = 'Слайд ' + (k + 1);
            var im = document.createElement('img');
            im.src = src;
            im.alt = 'Слайд ' + (k + 1);
            im.onerror = function () { b.style.display = 'none'; };
            b.appendChild(im);
            b.addEventListener('click', function () { showSlide(k); });
            thumbsBox.appendChild(b);
        });
    }

    function showSlide(i) {
        var slides = slidesFor(currentColor);
        if (!slides.length) return;
        current = (i + slides.length) % slides.length;
        if (imgEl) imgEl.src = slides[current];
        // ВАЖНО: поле картинки заказа здесь НЕ трогаем —
        // в заказ всегда идёт фото цвета, а не чертёж на экране
        if (counter) counter.textContent = (current + 1) + ' / ' + slides.length;
        Array.prototype.forEach.call(thumbsBox.children, function (b, k) {
            b.classList.toggle('active', k === current);
        });
    }

    // Стрелки
    var prevBtn = document.querySelector('.g-prev');
    var nextBtn = document.querySelector('.g-next');
    if (prevBtn) prevBtn.addEventListener('click', function () { showSlide(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { showSlide(current + 1); });

    // Свайп на телефоне
    var mainBox = document.getElementById('gallery-main');
    var startX = null;
    if (mainBox) {
        mainBox.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; });
        mainBox.addEventListener('touchend', function (e) {
            if (startX === null) return;
            var dx = e.changedTouches[0].clientX - startX;
            if (Math.abs(dx) > 40) showSlide(current + (dx < 0 ? 1 : -1));
            startX = null;
        });
    }

    // Заливка кружков цветом из data-атрибута
    document.querySelectorAll('.js-color').forEach(function (btn) {
        btn.style.backgroundColor = btn.dataset.color;
    });

    // Записать путь фото цвета в заказ
    function syncCartImage() {
        var imgInput = document.querySelector('.js-image-input');
        if (imgInput) imgInput.value = colorPhotoPath();
    }

    // Смена варианта (длины / Стандарт-Премиум): чертёж + описание. Картинку заказа не трогаем
    document.querySelectorAll('.js-variant').forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
            document.querySelectorAll('.js-variant').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');

            var vInput = document.querySelector('.js-variant-input');
            if (vInput) vInput.value = btn.dataset.value;

            if (data.variantOrder && data.variantOrder[idx]) currentVariantKey = data.variantOrder[idx];

            var descEl = document.getElementById('item-desc');
            if (descEl && btn.dataset.desc) descEl.textContent = btn.dataset.desc;

            current = 0;
            renderThumbs(slidesFor(currentColor));
            showSlide(0);
        });
    });

    // Смена цвета: фото цвета + те же чертежи + путь фото в заказ
    document.querySelectorAll('.js-color').forEach(function (btn) {
        btn.addEventListener('click', function () {
            document.querySelectorAll('.js-color').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');

            currentColor = btn.dataset.slug;
            current = 0;

            var colorInput = document.querySelector('.js-color-input');
            if (colorInput) colorInput.value = btn.dataset.value;

            var nameEl = document.querySelector('.js-color-name');
            if (nameEl) nameEl.textContent = btn.dataset.value;

            syncCartImage();
            renderThumbs(slidesFor(currentColor));
            showSlide(0);
        });
    });

    // Старт: активный вариант в заказ + путь фото первого цвета в заказ + лента
    var activeV = document.querySelector('.js-variant.active');
    if (activeV) {
        var vInput0 = document.querySelector('.js-variant-input');
        if (vInput0) vInput0.value = activeV.dataset.value;
    }
    syncCartImage();
    renderThumbs(slidesFor(currentColor));
    showSlide(0);
});