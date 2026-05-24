const Docxtemplater = require('docxtemplater');
const PizZip = require('pizzip');

const zip = new PizZip();
zip.file("word/document.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Hello {{name</w:t></w:r></w:p></w:body></w:document>');
zip.file("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/></Types>');

try {
  new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      delimiters: { start: '{{', end: '}}' }
  });
} catch (error) {
  console.log("Error Name:", error.name);
  console.log("Error Message:", error.message);
  if (error.properties && error.properties.errors) {
     console.log("Sub errors:");
     error.properties.errors.forEach(e => {
        console.log("  - Explanation:", e.properties?.explanation);
        console.log("  - Message:", e.message);
        console.log("  - ID:", e.properties?.id);
        console.log("  - Context:", e.properties?.context);
     });
  }
}
