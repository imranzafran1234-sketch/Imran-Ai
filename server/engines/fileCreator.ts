import { jsPDF } from 'jspdf';
import JSZip from 'jszip';

export interface CreatedFilePayload {
  filename: string;
  mimeType: string;
  format: string;
  base64: string;
  size: number;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sanitizeFilename(name: string, ext: string): string {
  const clean = name.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.+$/, '');
  const base = clean.includes('.') ? clean.slice(0, clean.lastIndexOf('.')) : clean;
  return `${base || 'imran_dokumen'}.${ext}`;
}

// Genuine multi-format file creator using open-source pure JS libraries
export async function createRealFile(
  rawName: string,
  requestedFormat: string,
  content: string,
  title = 'Dokumen IMRAN AI'
): Promise<CreatedFilePayload> {
  const fmt = requestedFormat.toLowerCase().replace(/^\./, '');

  if (fmt === 'pdf') {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    doc.setFontSize(18);
    doc.text(title, 48, 64);
    doc.setFontSize(10);
    doc.setTextColor(120, 120, 130);
    doc.text(`Dihasilkan oleh IMRAN AI · ${new Date().toLocaleDateString('ms-MY')}`, 48, 84);
    doc.setTextColor(25, 25, 35);
    doc.setFontSize(11);
    const wrapped = doc.splitTextToSize(content, 500);
    let y = 120;
    for (const line of wrapped) {
      if (y > 780) {
        doc.addPage();
        y = 56;
      }
      doc.text(line, 48, y);
      y += 16;
    }
    const arrayBuf = doc.output('arraybuffer');
    const buf = Buffer.from(arrayBuf);
    return {
      filename: sanitizeFilename(rawName, 'pdf'),
      mimeType: 'application/pdf',
      format: 'pdf',
      base64: buf.toString('base64'),
      size: buf.length,
    };
  }

  if (fmt === 'docx') {
    const zip = new JSZip();
    zip.file(
      '[Content_Types].xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
    );
    zip.file(
      '_rels/.rels',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
    );
    const paragraphs = [title, '', ...content.split('\n')].map(
      (line, idx) =>
        `<w:p><w:r>${idx === 0 ? '<w:rPr><w:b/><w:sz w:val="32"/></w:rPr>' : ''}<w:t xml:space="preserve">${escapeXml(line)}</w:t></w:r></w:p>`
    );
    zip.file(
      'word/document.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${paragraphs.join('')}<w:sectPr/></w:body>
</w:document>`
    );
    const buf = await zip.generateAsync({ type: 'nodebuffer' });
    return {
      filename: sanitizeFilename(rawName, 'docx'),
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      format: 'docx',
      base64: buf.toString('base64'),
      size: buf.length,
    };
  }

  if (fmt === 'xlsx') {
    const zip = new JSZip();
    const rows = content
      .split('\n')
      .filter((r) => r.trim().length > 0)
      .map((line) => line.split(/[\t,;]/).map((c) => c.trim()));
    const sheetRows = rows
      .map((cols, rIdx) => {
        const cells = cols
          .map((val, cIdx) => {
            const colLetter = String.fromCharCode(65 + (cIdx % 26));
            return `<c r="${colLetter}${rIdx + 1}" t="inlineStr"><is><t>${escapeXml(val)}</t></is></c>`;
          })
          .join('');
        return `<row r="${rIdx + 1}">${cells}</row>`;
      })
      .join('');

    zip.file(
      '[Content_Types].xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`
    );
    zip.file(
      '_rels/.rels',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
    );
    zip.file(
      'xl/workbook.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="IMRAN" sheetId="1" r:id="rId1"/></sheets>
</workbook>`
    );
    zip.file(
      'xl/_rels/workbook.xml.rels',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`
    );
    zip.file(
      'xl/worksheets/sheet1.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${sheetRows}</sheetData>
</worksheet>`
    );
    const buf = await zip.generateAsync({ type: 'nodebuffer' });
    return {
      filename: sanitizeFilename(rawName, 'xlsx'),
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      format: 'xlsx',
      base64: buf.toString('base64'),
      size: buf.length,
    };
  }

  if (fmt === 'pptx') {
    const zip = new JSZip();
    const lines = content.split('\n').filter((l) => l.trim()).slice(0, 8);
    const bodyRuns = [title, ...lines]
      .map(
        (l, idx) =>
          `<a:p><a:r><a:rPr lang="en-US" sz="${idx === 0 ? 3200 : 1800}" ${idx === 0 ? 'b="1"' : ''}><a:solidFill><a:srgbClr val="${idx === 0 ? 'C4B5FD' : 'F2F1F7'}"/></a:solidFill></a:rPr><a:t>${escapeXml(l)}</a:t></a:r></a:p>`
      )
      .join('');
    zip.file(
      '[Content_Types].xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  <Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>
</Types>`
    );
    zip.file(
      '_rels/.rels',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`
    );
    zip.file(
      'ppt/presentation.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst>
  <p:sldSz cx="9144000" cy="5143500"/>
</p:presentation>`
    );
    zip.file(
      'ppt/_rels/presentation.xml.rels',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>
</Relationships>`
    );
    zip.file(
      'ppt/slides/slide1.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="09090D"/></a:solidFill></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr/>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="TextBox"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="457200" y="457200"/><a:ext cx="8229600" cy="4229100"/></a:xfrm><a:prstGeom prst="rect"/></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/>${bodyRuns}</p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`
    );
    const buf = await zip.generateAsync({ type: 'nodebuffer' });
    return {
      filename: sanitizeFilename(rawName, 'pptx'),
      mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      format: 'pptx',
      base64: buf.toString('base64'),
      size: buf.length,
    };
  }

  if (fmt === 'zip') {
    const zip = new JSZip();
    zip.file('README.md', `# ${title}\n\n${content}`);
    zip.file('manifest.json', JSON.stringify({ title, generator: 'IMRAN AI File Creator', createdAt: new Date().toISOString() }, null, 2));
    const buf = await zip.generateAsync({ type: 'nodebuffer' });
    return {
      filename: sanitizeFilename(rawName, 'zip'),
      mimeType: 'application/zip',
      format: 'zip',
      base64: buf.toString('base64'),
      size: buf.length,
    };
  }

  const mimeMap: Record<string, string> = {
    txt: 'text/plain;charset=utf-8',
    md: 'text/markdown;charset=utf-8',
    csv: 'text/csv;charset=utf-8',
    json: 'application/json;charset=utf-8',
    html: 'text/html;charset=utf-8',
    css: 'text/css;charset=utf-8',
    js: 'text/javascript;charset=utf-8',
    ts: 'text/plain;charset=utf-8',
    py: 'text/plain;charset=utf-8',
  };
  const safeExt = mimeMap[fmt] ? fmt : 'txt';
  const buf = Buffer.from(content, 'utf8');
  return {
    filename: sanitizeFilename(rawName, safeExt),
    mimeType: mimeMap[safeExt] || 'text/plain;charset=utf-8',
    format: safeExt,
    base64: buf.toString('base64'),
    size: buf.length,
  };
}
