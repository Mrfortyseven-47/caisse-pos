const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {

  // catégories
  getCategories: () => ipcRenderer.invoke('categories:getAll'),
  createCategory: name => ipcRenderer.invoke('categories:create', name),
  updateCategory: (id, name) => ipcRenderer.invoke('categories:update', id, name),
  deleteCategory: id => ipcRenderer.invoke('categories:delete', id),


  // produits
  getProducts: () => ipcRenderer.invoke('products:getAll'),
  createProduct: data => ipcRenderer.invoke('products:create', data),
  updateProduct: (id, data) => ipcRenderer.invoke('products:update', id, data),
  deleteProduct: id => ipcRenderer.invoke('products:delete', id)

  ,
  // impression / PDF
  // prend en paramètre les données du ticket { storeName, cashierName, dateTime, items, total }
  printTicket: (ticketData) => ipcRenderer.invoke('print:ticket', ticketData)

});