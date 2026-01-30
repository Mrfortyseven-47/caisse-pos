const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const dbService = require('./database/db');
const fs = require('fs');
const { dialog } = require('electron');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.maximize();
  win.loadFile('src/index.html');
}

app.whenReady().then(() => {
  dbService.initDB();   //  DB + tables
  createWindow();
});

// ===== IPC CATEGORIES =====

ipcMain.handle('categories:getAll', async () => {
  return await dbService.getCategories();
});

ipcMain.handle('categories:create', async (event, name) => {
  return await dbService.createCategory(name);
});

ipcMain.handle('categories:update', async (event, id, name) => {
  return await dbService.updateCategory(id, name);
});

ipcMain.handle('categories:delete', async (event, id) => {
  return await dbService.deleteCategory(id);
});


// ===== IPC PRODUITS =====

ipcMain.handle('products:getAll', async () => {
  return await dbService.getProducts();
});

ipcMain.handle('products:create', async (event, data) => {
  return await dbService.createProduct(data);
});

ipcMain.handle('products:update', async (event, id, data) => {
  return await dbService.updateProduct(id, data);
});

ipcMain.handle('products:delete', async (event, id) => {
  return await dbService.deleteProduct(id);
});

// ===== IPC IMPRIMER / GÉNÉRER PDF (fenêtre dédiée ticket) =====
ipcMain.handle('print:ticket', async (event, ticketData) => {
  try {
    // Demander où sauvegarder depuis la fenêtre parente
    const parentWin = BrowserWindow.fromWebContents(event.sender);
    const { canceled, filePath } = await dialog.showSaveDialog(parentWin, {
      title: 'Enregistrer le ticket en PDF',
      defaultPath: path.join(app.getPath('desktop'), 'ticket.pdf'),
      filters: [{ name: 'PDF', extensions: ['pdf'] }]
    });

    if (canceled || !filePath) return { canceled: true };

    // Générer une fenêtre cachée contenant uniquement le ticket
    const printWin = new BrowserWindow({
      width: 384,
      height: 800,
      show: false,
      webPreferences: {
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false
      }
    });

    // Construire le HTML du ticket (simple template inline)
    const ticketHtml = `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <title>Ticket</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; margin: 0; padding: 10px; width: 280px; }
          .header { text-align: center; margin-bottom: 10px; }
          .store { font-weight: bold; font-size: 14px; }
          .meta { font-size: 12px; color: #333; margin-bottom: 8px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th, td { padding: 4px 0; }
          .item-name { font-size: 12px; }
          .totals { margin-top: 10px; border-top: 1px dashed #000; padding-top: 8px; }
          .right { text-align: right; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="store">${escapeHtml(ticketData.storeName || '')}</div>
          <div class="meta">Caissier: ${escapeHtml(ticketData.cashierName || '')}</div>
          <div class="meta">${escapeHtml(ticketData.dateTime || '')}</div>
        </div>

        <table>
          <thead>
            <tr><th style="text-align:left">Produit</th><th class="right">Qté</th><th class="right">Prix</th></tr>
          </thead>
          <tbody>
            ${ (ticketData.items || []).map(i => `
              <tr>
                <td class="item-name">${escapeHtml(i.name)}</td>
                <td class="right">${escapeHtml(String(i.qty))}</td>
                <td class="right">${escapeHtml(String(i.price))}</td>
              </tr>
            `).join('') }
          </tbody>
        </table>

        <div class="totals">
          <div style="display:flex;justify-content:space-between;font-weight:bold">
            <div>Total</div>
            <div>${escapeHtml(String(ticketData.total || 0))} FCFA</div>
          </div>
        </div>
      </body>
      </html>
    `;

    // Petite utilitaire d'échappement pour éviter injection
    function escapeHtml(s) {
      if (!s) return '';
      return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    await printWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(ticketHtml));

    // Attendre le rendu
    await new Promise(resolve => {
      printWin.webContents.once('did-finish-load', resolve);
    });

    const pdfBuffer = await printWin.webContents.printToPDF({ printBackground: true, marginsType: 0 });

    fs.writeFileSync(filePath, pdfBuffer);

    // Fermer la fenêtre d'impression
    try { printWin.destroy(); } catch (e) {}

    return { canceled: false, filePath };
  } catch (err) {
    console.error('Erreur génération PDF :', err);
    throw err;
  }
});