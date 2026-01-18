/**
 * @OnlyCurrentDoc
 */

// Replace this with your NGROK URL or Public Server URL
var API_BASE_URL = 'https://YOUR_NGROK_URL.ngrok-free.app/api/mermaid';

function onOpen() {
  DocumentApp.getUi()
      .createMenu('Mermaid AI')
      .addItem('Open Generator', 'showSidebar')
      .addToUi();
}

function showSidebar() {
  var html = HtmlService.createHtmlOutputFromFile('Sidebar')
      .setTitle('Mermaid Diagram Generator')
      .setWidth(300);
  DocumentApp.getUi().showSidebar(html);
}

function generateDiagram(prompt) {
  var url = API_BASE_URL + '/generate';
  var payload = {
    "prompt": prompt
  };
  
  var options = {
    'method' : 'post',
    'contentType': 'application/json',
    'payload' : JSON.stringify(payload),
    'muteHttpExceptions': true
  };
  
  try {
    var response = UrlFetchApp.fetch(url, options);
    var responseCode = response.getResponseCode();
    if (responseCode !== 200) {
      throw new Error('Backend Error: ' + response.getContentText());
    }
    return JSON.parse(response.getContentText());
  } catch (e) {
    throw new Error('Connection Failed: ' + e.message);
  }
}

function convertDiagram(mermaidCode) {
  var url = API_BASE_URL + '/convert';
  var payload = {
    "mermaidCode": mermaidCode
  };
  
  var options = {
    'method' : 'post',
    'contentType': 'application/json',
    'payload' : JSON.stringify(payload),
    'muteHttpExceptions': true
  };
  
  try {
    var response = UrlFetchApp.fetch(url, options);
    var responseCode = response.getResponseCode();
    if (responseCode !== 200) {
      throw new Error('Backend Error: ' + response.getContentText());
    }
    // The convert endpoint returns raw image bytes, so we need to handle it differently
    // Actually, UrlFetchApp response.getBlob() works well for images.
    var blob = response.getBlob();
    return Utilities.base64Encode(blob.getBytes());
  } catch (e) {
    throw new Error('Connection Failed: ' + e.message);
  }
}

function insertImageToDoc(base64Image) {
  try {
    var doc = DocumentApp.getActiveDocument();
    var cursor = doc.getCursor();
    var blob = Utilities.newBlob(Utilities.base64Decode(base64Image), 'image/png', 'diagram.png');
    
    if (cursor) {
      cursor.insertInlineImage(blob);
    } else {
      var body = doc.getBody();
      body.appendParagraph('').appendInlineImage(blob);
    }
  } catch (e) {
    throw new Error('Failed to insert image: ' + e.message);
  }
}
