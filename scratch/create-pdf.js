const { PDFDocument } = require('pdf-lib');
const fs = require('fs');

async function run() {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([600, 800]);
  page.drawText('Hello World PDF!', { x: 50, y: 700 });
  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync('test.pdf', pdfBytes);
  console.log('test.pdf created!');
}

run();
