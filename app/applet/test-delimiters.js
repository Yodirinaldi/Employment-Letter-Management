const Docxtemplater = require('docxtemplater');
const PizZip = require('pizzip');
const fs = require('fs');

// Create a simple valid mock zip just to test instantiation 
const zip = new PizZip();
zip.file("word/document.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Hello {{name}}</w:t></w:r></w:p></w:body></w:document>');
zip.file("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/></Types>');

try {
  const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      delimiters: { start: '{{', end: '}}' }
  });
  console.log("Success {{name}} parsed as variables:", doc.getZip().files["word/document.xml"].asText());
} catch (e) {
  console.error("Error setting {{", e.message);
}
