const axios = require('axios');
const fs = require('fs');

// 🛡️ Insira sua chave e token aqui:
const API_KEY = '0c144c8037ab58d43261ad09b645787f';
const TOKEN = 'ATTAbe35ba72aee23b735f43d55006afa7751adbfd0cd671e9ff6bdd47913262a286060F0F59';

// 📂 Lê o arquivo JSON exportado
const boardData = JSON.parse(fs.readFileSync('trello-import-config.json', 'utf-8'));

// 🔧 Cria o quadro
async function createBoard(name) {
  const response = await axios.post(`https://api.trello.com/1/boards/?name=${encodeURIComponent(name)}&defaultLists=false&key=${API_KEY}&token=${TOKEN}`);
  return response.data.id;
}

// 📌 Cria uma lista
async function createList(boardId, listName, pos) {
  const response = await axios.post(`https://api.trello.com/1/lists?name=${encodeURIComponent(listName)}&idBoard=${boardId}&pos=${pos}&key=${API_KEY}&token=${TOKEN}`);
  return response.data.id;
}

// 🃏 Cria um card
async function createCard(name, listId, pos) {
  await axios.post(`https://api.trello.com/1/cards?name=${encodeURIComponent(name)}&idList=${listId}&pos=${pos}&key=${API_KEY}&token=${TOKEN}`);
}

(async () => {
  try {
    const boardId = await createBoard(boardData.name);
    console.log(`✔️ Quadro criado: ${boardData.name}`);

    const listIdMap = {};

    // Cria as listas
    for (const list of boardData.lists) {
      const listId = await createList(boardId, list.name, list.pos);
      listIdMap[list.name] = listId;
      console.log(`📄 Lista criada: ${list.name}`);
    }

    // Cria os cards
    for (const card of boardData.cards) {
      const listId = listIdMap[card.idList];
      await createCard(card.name, listId, card.pos);
      console.log(`📝 Card criado: ${card.name}`);
    }

    console.log('✅ Importação completa!');
  } catch (error) {
    console.error('❌ Erro ao importar:', error.response?.data || error.message);
  }
})();
