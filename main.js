// معدل ضريبة القيمة المضافة (VAT)
const VAT_RATE = 0.15;

// دالة للحصول على محتوى السلة من sessionStorage (يعمل في الملفات المحلية)
function getCart() {
    try {
        const cart = sessionStorage.getItem('dogHotelCart');
        return cart ? JSON.parse(cart) : [];
    } catch (error) {
        console.error('Error getting cart from sessionStorage:', error);
        return [];
    }
}

// دالة لحفظ محتوى السلة في sessionStorage
function saveCart(cart) {
    try {
        sessionStorage.setItem('dogHotelCart', JSON.stringify(cart));
    } catch (error) {
        console.error('Error saving cart to sessionStorage:', error);
    }
}

// دالة لإضافة عنصر إلى السلة
function addToCart(name, price, type = 'service') {
    console.log('Adding to cart:', name, price, type); // إضافة للاختبار
    const cart = getCart();
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.quantity += 1; // زيادة الكمية إذا كان العنصر موجوداً
    } else {
        cart.push({ name, price, quantity: 1, type }); // إضافة عنصر جديد
    }
    saveCart(cart);
    alert('تمت الإضافة إلى السلة'); // رسالة تأكيد
    updateCartCount(); // تحديث عدد العناصر في السلة
    if (document.getElementById('cart-items')) {
        renderCartPage(); // إعادة عرض صفحة السلة إذا كانت موجودة
    }
    if (document.getElementById('checkout-subtotal')) {
        renderCheckoutSummary(); // إعادة عرض ملخص الدفع إذا كان موجوداً
    }
}

// دالة لحذف عنصر من السلة
function removeFromCart(index) {
    const cart = getCart();
    cart.splice(index, 1); // حذف العنصر بالفهرس
    saveCart(cart);
    if (document.getElementById('cart-items')) {
        renderCartPage();
    }
    if (document.getElementById('checkout-subtotal')) {
        renderCheckoutSummary();
    }
    updateCartCount();
}

// دالة لتغيير كمية عنصر في السلة
function changeQty(index, delta) {
    const cart = getCart();
    if (!cart[index]) return;
    cart[index].quantity += delta; // تغيير الكمية
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1); // حذف العنصر إذا أصبحت الكمية صفراً أو أقل
    }
    saveCart(cart);
    if (document.getElementById('cart-items')) {
        renderCartPage();
    }
    if (document.getElementById('checkout-subtotal')) {
        renderCheckoutSummary();
    }
    updateCartCount();
}
// دالة لحساب إجماليات السلة
function cartTotals() {
    const cart = getCart();
    const totalPrice = +(cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2)); // السعر الإجمالي المعروض (شامل الضريبة)
    const subtotal = +(totalPrice / (1 + VAT_RATE)).toFixed(2); // حساب المجموع الفرعي (قبل الضريبة)
    const fees = +(subtotal * VAT_RATE).toFixed(2); // حساب الضريبة
    const total = +(subtotal + fees).toFixed(2); // حساب الإجمالي
    return { subtotal, fees, total };
}

// دالة لتحديث عدد العناصر في السلة المعروض
function updateCartCount() {
    const countEl = document.getElementById('cart-count');
    if (!countEl) return;
    const count = getCart().reduce((sum, item) => sum + item.quantity, 0); // حساب العدد الإجمالي
    countEl.textContent = count;
}

// دالة لعرض صفحة السلة
function renderCartPage() {
    console.log('Rendering cart page...');
    const tableBody = document.getElementById('cart-items');
    const emptyState = document.getElementById('cart-empty');
    const tableWrap = document.getElementById('table-wrap');
    const summarySubtotal = document.getElementById('summary-subtotal');
    const summaryFees = document.getElementById('summary-fees');
    const summaryTotal = document.getElementById('summary-total');
    if (!tableBody) return;
    const cart = getCart();
    console.log('Cart contents:', cart);
    tableBody.innerHTML = ''; // مسح المحتوى السابق
    if (cart.length === 0) {
        if (emptyState) emptyState.style.display = 'block'; // عرض حالة السلة الفارغة
        if (tableWrap) {
            tableWrap.classList.remove('visible');
            setTimeout(() => {
                tableWrap.style.display = 'none';
            }, 300);
        }
    } else {
        if (emptyState) emptyState.style.display = 'none';
        if (tableWrap) {
            tableWrap.style.display = 'block';
            setTimeout(() => {
                tableWrap.classList.add('visible');
            }, 10);
        }
    }
    cart.forEach((item, index) => {
        const tr = document.createElement('tr'); // إنشاء صف جديد
        const rowParts = [];
        rowParts.push(`<td>${item.name}</td>`); // عمود الاسم
        rowParts.push(`<td>${item.price.toFixed(2)} $</td>`); // عمود السعر
        rowParts.push('<td>'); // عمود الكمية
        rowParts.push('<div class="qty-controls">');
        rowParts.push(`<button class="qty-btn" onclick="changeQty(${index}, 1)">+</button>`); // زر الزيادة
        rowParts.push(`<span>${item.quantity}</span>`); // عرض الكمية
        rowParts.push(`<button class="qty-btn" onclick="changeQty(${index}, -1)">-</button>`); // زر النقصان
        rowParts.push('</div>');
        rowParts.push('</td>');
        rowParts.push(`<td>${(item.price * item.quantity).toFixed(2)} $</td>`); // عمود الإجمالي
        rowParts.push(`<td><button class="btn" onclick="removeFromCart(${index})">حذف</button></td>`); // زر الحذف
        tr.innerHTML = rowParts.join('');
        tableBody.appendChild(tr);
    });
    const totals = cartTotals();
    if (summarySubtotal) summarySubtotal.textContent = totals.subtotal.toFixed(2) + ' $';
    if (summaryFees) summaryFees.textContent = totals.fees.toFixed(2) + ' $';
    if (summaryTotal) summaryTotal.textContent = totals.total.toFixed(2) + ' $';
}

function renderCheckoutSummary() {
    const subtotal = document.getElementById('checkout-subtotal');
    const fees = document.getElementById('checkout-fees');
    const total = document.getElementById('checkout-total');
    if (!subtotal || !fees || !total) return;
    const totals = cartTotals();
    subtotal.textContent = totals.subtotal.toFixed(2) + ' $';
    fees.textContent = totals.fees.toFixed(2) + ' $';
    total.textContent = totals.total.toFixed(2) + ' $';
}
// متغيرات للقارئ الصوتي
let speechVoices = []; // قائمة الأصوات المتاحة
let readerButton = null; // زر القارئ
let readerIcon = null; // أيقونة القارئ
let readerActive = false; // حالة القارئ

// متغير لحفظ حجم الخط
let currentFontSize = parseInt(localStorage.getItem('dogHotelFontSize') || '16'); // استرجاع من المحفوظات أو افتراضي 16

// دالة لتحميل الأصوات المتاحة
function loadSpeechVoices() {
    if (!('speechSynthesis' in window)) return [];
    speechVoices = window.speechSynthesis.getVoices();
    return speechVoices;
}

// دالة للحصول على الصوت المفضل
function getPreferredVoice() {
    const voices = speechVoices.length ? speechVoices : loadSpeechVoices();
    return voices.find(v => (v.lang || '').toLowerCase().startsWith('ar')) || // صوت عربي
        voices.find(v => (v.lang || '').toLowerCase().startsWith('en')) || // صوت إنجليزي
        null;
}

// دالة لتطبيق حجم الخط
function applyFontSize() {
    document.documentElement.style.setProperty('--font-size', currentFontSize + 'px');
    localStorage.setItem('dogHotelFontSize', currentFontSize);
}

// دالة لزيادة حجم الخط
function increaseFont() {
    if (currentFontSize < 24) {
        currentFontSize += 1;
        applyFontSize();
    }
}

// دالة لتصغير حجم الخط
function decreaseFont() {
    if (currentFontSize > 12) {
        currentFontSize -= 1;
        applyFontSize();
    }
}

// دالة لتحديث أيقونة القارئ
function updateReaderIcon(isPlaying) {
    if (!readerIcon) return;
    readerIcon.classList.toggle('fa-play', !isPlaying); // أيقونة التشغيل
    readerIcon.classList.toggle('fa-stop', isPlaying); // أيقونة الإيقاف
    if (readerButton) {
        readerButton.title = isPlaying ? 'إيقاف القارئ' : 'تشغيل القارئ';
    }
}

// دالة لإيقاف القارئ
function stopReader() {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    readerActive = false;
    updateReaderIcon(false);
}

// دالة لبدء القارئ
function startReader() {
    if (!('speechSynthesis' in window)) {
        alert('المتصفح لا يدعم خاصية القراءة الصوتية');
        return;
    }
    const main = document.querySelector('main');
    const text = main ? main.innerText : document.body.innerText;
    if (!text.trim()) return;
    const voices = speechVoices.length ? speechVoices : loadSpeechVoices();
    const hasArabic = /[\u0600-\u06FF]/.test(text); // فحص وجود نص عربي
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95; // سرعة الكلام
    utterance.pitch = 1; // درجة الصوت
    utterance.volume = 1; // مستوى الصوت
    if (hasArabic) {
        utterance.lang = 'ar-SA'; // اللغة العربية
        const arabicVoice = voices.find(v => (v.lang || '').toLowerCase().startsWith('ar')) || null;
        if (arabicVoice) {
            utterance.voice = arabicVoice;
        } else {
            alert('لا توجد أصوات عربية مثبتة في متصفحك؛ سيتم استخدام الصوت الإنجليزي كبديل.');
            utterance.lang = 'en-US';
            const englishVoice = voices.find(v => (v.lang || '').toLowerCase().startsWith('en')) || null;
            if (englishVoice) utterance.voice = englishVoice;
        }
    } else {
        utterance.lang = 'en-US';
        const englishVoice = voices.find(v => (v.lang || '').toLowerCase().startsWith('en')) || null;
        if (englishVoice) utterance.voice = englishVoice;
    }
    utterance.onstart = () => {
        readerActive = true;
        updateReaderIcon(true);
    };
    utterance.onend = () => {
        readerActive = false;
        updateReaderIcon(false);
    };
    utterance.onerror = () => {
        readerActive = false;
        updateReaderIcon(false);
    };
    window.speechSynthesis.speak(utterance);
}

// دالة لتبديل حالة القارئ
function toggleReader() {
    if (!('speechSynthesis' in window)) {
        alert('المتصفح لا يدعم خاصية القراءة الصوتية');
        return;
    }
    if (readerActive || window.speechSynthesis.speaking) {
        stopReader();
        return;
    }
    startReader();
}

// دالة لربط زر القارئ
function bindReaderButton() {
    readerButton = document.querySelector('.nav-reader button');
    if (!readerButton) return;
    readerIcon = readerButton.querySelector('i');
    updateReaderIcon(false);
}
// دالة للتحقق من صحة البريد الإلكتروني
function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// دالة لمعالجة إرسال نموذج التواصل
function handleContactSubmit(event) {
    event.preventDefault(); // منع الإرسال الافتراضي
    const name = document.getElementById('contact-name');
    const email = document.getElementById('contact-email');
    const message = document.getElementById('contact-message');
    if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
        alert('يرجى تعبئة جميع الحقول المطلوبة');
        return;
    }
    if (!validateEmail(email.value.trim())) {
        alert('يرجى إدخال بريد إلكتروني صحيح');
        return;
    }
    emailjs.init("e9qlFT2fXAzkEOe7t"); // تهيئة EmailJS
    const templateParams = {
        from_name: name.value.trim(),
        from_email: email.value.trim(),
        message: message.value.trim(),
        to_email: 'abdelhakimhero14@gmail.com'
    };
    emailjs.send("service_onf7tnf", "template_5x5rpcj", templateParams)
        .then(function(response) {
            alert('تم إرسال رسالتك بنجاح');
            event.target.reset(); // إعادة تعيين النموذج
        }, function(error) {
            alert('حدث خطأ أثناء إرسال الرسالة يرجى المحاولة مرة أخرى');
            console.error('EmailJS error:', error);
        });
}

// دالة لمعالجة إرسال نموذج الدفع
function handleCheckoutSubmit(event) {
    event.preventDefault();
    const requiredIds = [
        'owner-name', 'dog-name', 'owner-email', 'dog-breed',
        'card-holder', 'card-number', 'card-expiry', 'card-cvv'
    ];
    for (const id of requiredIds) {
        const el = document.getElementById(id);
        if (!el || !el.value.trim()) {
            alert('يرجى تعبئة جميع الحقول المطلوبة');
            return;
        }
    }
    alert('تم تأكيد الطلب بنجاح');
}

// دالة لتبديل القائمة
function toggleMenu() {
    const navLinks = document.getElementById('nav-links');
    if (navLinks) {
        navLinks.classList.toggle('show'); // تبديل عرض القائمة
    }
}

// دالة لإغلاق القائمة
function closeMenu() {
    const navLinks = document.getElementById('nav-links');
    if (navLinks) {
        navLinks.classList.remove('show');
    }
}

// حدث تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    applyFontSize(); // تطبيق حجم الخط
    updateCartCount(); // تحديث عدد السلة
    renderCartPage(); // عرض صفحة السلة
    renderCheckoutSummary(); // عرض ملخص الدفع
    bindReaderButton(); // ربط زر القارئ
    loadSpeechVoices(); // تحميل الأصوات
    const navLinks = document.getElementById('nav-links');
    if (navLinks) {
        const links = navLinks.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', closeMenu); // إغلاق القائمة عند النقر على رابط
        });
    }
    if ('speechSynthesis' in window) {
        window.speechSynthesis.addEventListener('voiceschanged', () => {
            loadSpeechVoices(); // إعادة تحميل الأصوات عند التغيير
            updateReaderIcon(readerActive);
        });
    }
});