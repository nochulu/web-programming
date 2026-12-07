const alignList = ['left', 'center', 'right'];
const nameSizes = ['24px', '26px', '28px'];
const postSizes = ['14px', '16px', '18px'];

const addBlock = document.getElementById('add-block');
const newBlock = document.getElementById('new-block');

// показать поле для второго телефона
function addNumber() {
    addBlock.style.display = 'none';
    newBlock.style.display = 'flex';
}

// убрать второй телефон
function removeNumber() {
    newBlock.style.display = 'none';
    addBlock.style.display = 'flex';
    document.getElementById('phone2').value = '';
}

// значение выбранной радио-кнопки по имени группы
function getChecked(name) {
    return document.querySelector('input[name="' + name + '"]:checked').value;
}

// записать текст в элемент визитки; пустой текст — скрыть элемент
function setText(id, text) {
    const el = document.getElementById(id);
    el.textContent = text;
    el.style.display = text ? 'block' : 'none';
}

// всё меняется только по кнопке «Применить»
function createCard() {
    document.getElementById('card').style.display = 'flex';

    setText('card-org', document.getElementById('org').value.trim());

    setText('card-name', document.getElementById('name').value.trim());
    const nameEl = document.getElementById('card-name');
    nameEl.style.textAlign = alignList[getChecked('name-align')];
    nameEl.style.fontSize = nameSizes[getChecked('name-size')];

    setText('card-post', document.getElementById('post').value.trim());
    const postEl = document.getElementById('card-post');
    postEl.style.textAlign = alignList[getChecked('post-align')];
    postEl.style.fontSize = postSizes[getChecked('post-size')];

    setText('card-phone1', document.getElementById('phone1').value.trim());

    let phone2 = '';
    if (newBlock.style.display === 'flex') {
        phone2 = document.getElementById('phone2').value.trim();
    }
    setText('card-phone2', phone2);

    let email = '';
    if (document.getElementById('see-email').checked) {
        email = document.getElementById('email').value.trim();
    }
    setText('card-email', email);

    let address = '';
    if (document.getElementById('see-address').checked) {
        address = document.getElementById('address').value.trim();
    }
    setText('card-address', address);
}
