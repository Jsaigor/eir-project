// ======================
// CONSULTA IMEI / IMSI
// ======================
document.getElementById('btnCheck').addEventListener('click', async () => {
    const type = document.getElementById('typeCheck').value;
    const value = document.getElementById('valueCheck').value.trim();
    const resultBox = document.getElementById('checkResult');

    resultBox.className = 'result';
    resultBox.style.display = 'none';

    if (!value) {
        showError(resultBox, 'Debe ingresar un valor');
        return;
    }

    try {
        const res = await fetch(
            `/api/check?type=${encodeURIComponent(type)}&value=${encodeURIComponent(value)}`
        );
        const data = await res.json();

        resultBox.textContent = JSON.stringify(data, null, 2);
        resultBox.style.display = 'block';   // 👈 ESTO FALTABA
        resultBox.classList.add('show', 'ok');
    } catch (err) {
        showError(resultBox, 'Error al consultar');
    }
});

// ======================
// ALTA DE IMEI
// ======================
const imeiInput = document.getElementById('imeiInput');
const charsLeft = document.getElementById('charsLeft');
const submitBtn = document.getElementById('submitAdd');
const addResult = document.getElementById('addResult');

imeiInput.addEventListener('input', () => {
    // Solo números
    imeiInput.value = imeiInput.value.replace(/\D/g, '');

    const len = imeiInput.value.length;
    charsLeft.textContent = 15 - len;

    submitBtn.disabled = len !== 15;
});

document.getElementById('addForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const imei = imeiInput.value;
    const listCode = document.getElementById('listCode').value;
    const reason = document.getElementById('reason').value;

    addResult.className = 'result';
    addResult.style.display = 'none';

    try {
        const res = await fetch('/api/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                imei,
                listCode,
                reason
            })
        });

        const data = await res.json();

        // ✅ MOSTRAR RESULTADO
        addResult.textContent = JSON.stringify(data, null, 2);
        addResult.style.display = 'block';      // 👈 FALTABA
        addResult.classList.add('show', 'ok');  // 👈 FALTABA

        imeiInput.value = '';
        submitBtn.disabled = true;
        charsLeft.textContent = 15;

    } catch (err) {
        addResult.textContent = 'Error al agregar IMEI';
        addResult.style.display = 'block';      // 👈 TAMBIÉN
        addResult.classList.add('show', 'err');
    }
});


// ======================
function showError(el, msg) {
    el.textContent = msg;
    el.classList.add('show', 'err');
}
