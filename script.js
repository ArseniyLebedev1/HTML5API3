let db;

const request = indexedDB.open("myDB", 1);

request.onupgradeneeded = (event) => {
  const db = event.target.result;

  if (!db.objectStoreNames.contains("tableName")) {
    db.createObjectStore("tableName", {
      keyPath: "id",
      autoIncrement: true
    });
  }
};

request.onsuccess = (event) => {
  db = event.target.result;
  updateTable();
};

request.onerror = (event) => {
  console.error("Ошибка IndexedDB:", event.target.error);
};


function updateTable() {
  const tbody = document.getElementById("tbody");
  tbody.innerHTML = "";

  const transaction = db.transaction("tableName", "readonly");
  const store = transaction.objectStore("tableName");

  store.openCursor().onsuccess = (event) => {
    const cursor = event.target.result;

    if (cursor) {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td contenteditable="true" data-field="name">${cursor.value.name}</td>
        <td contenteditable="true" data-field="age">${cursor.value.age}</td>
        <td>
          <span class="action" onclick="updateItem(${cursor.key}, this)">Изменить</span>
        </td>
        <td>
          <span class="action" onclick="deleteItem(${cursor.key})">Удалить</span>
        </td>
      `;

      tbody.appendChild(tr);
      cursor.continue();
    }
  };
}


function saveItem() {
  const name = document.getElementById("name").value;
  const age = document.getElementById("age").value;

  const transaction = db.transaction("tableName", "readwrite");
  const store = transaction.objectStore("tableName");

  store.add({ name, age });

  transaction.oncomplete = () => {
    alert("Запись успешно добавлена");
    updateTable();
  };
}


function updateItem(key, element) {
  const tr = element.closest("tr");
  const tds = tr.querySelectorAll("[contenteditable]");

  const updatedItem = {
    id: key,
    name: tds[0].textContent,
    age: tds[1].textContent
  };

  const transaction = db.transaction("tableName", "readwrite");
  const store = transaction.objectStore("tableName");

  store.put(updatedItem);

  transaction.oncomplete = () => {
    alert("Запись успешно изменена");
    updateTable();
  };
}


function deleteItem(key) {
  const transaction = db.transaction("tableName", "readwrite");
  const store = transaction.objectStore("tableName");

  store.delete(key);

  transaction.oncomplete = () => {
    alert("Запись успешно удалена");
    updateTable();
  };
}
