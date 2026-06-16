/**
 * Converts the legacy block array format used by StudyOSBlockEditor
 * into valid HTML that TipTap can consume.
 *
 * Block format: { id, type, content, checked?, url?, captionText? }
 * Types: text, h1, h2, h3, list, todo, callout, code, image, video, bookmark
 */
export function blocksToHtml(blocks) {
  if (!blocks || blocks.length === 0) return '';

  let html = '';
  let inList = false;
  let inOrderedList = false;

  const closeList = () => {
    if (inList) { html += '</ul>'; inList = false; }
    if (inOrderedList) { html += '</ol>'; inOrderedList = false; }
  };

  for (const block of blocks) {
    const content = block.content || '';
    
    // Skip empty text blocks at the end
    if (block.type === 'text' && !content.trim()) {
      closeList();
      html += '<p></p>';
      continue;
    }

    switch (block.type) {
      case 'h1':
        closeList();
        html += `<h1>${escapeHtml(content)}</h1>`;
        break;

      case 'h2':
        closeList();
        html += `<h2>${escapeHtml(content)}</h2>`;
        break;

      case 'h3':
        closeList();
        html += `<h3>${escapeHtml(content)}</h3>`;
        break;

      case 'list':
        if (!inList) {
          closeList();
          html += '<ul>';
          inList = true;
        }
        html += `<li><p>${escapeHtml(content)}</p></li>`;
        break;

      case 'ordered':
        if (!inOrderedList) {
          closeList();
          html += '<ol>';
          inOrderedList = true;
        }
        html += `<li><p>${escapeHtml(content)}</p></li>`;
        break;

      case 'todo':
        closeList();
        html += `<ul data-type="taskList"><li data-type="taskItem" data-checked="${block.checked ? 'true' : 'false'}"><label><input type="checkbox" ${block.checked ? 'checked' : ''}></label><div><p>${escapeHtml(content)}</p></div></li></ul>`;
        break;

      case 'callout':
        closeList();
        html += `<blockquote><p>${escapeHtml(content)}</p></blockquote>`;
        break;

      case 'code':
        closeList();
        html += `<pre><code>${escapeHtml(content)}</code></pre>`;
        break;

      case 'image':
        closeList();
        if (block.url) {
          html += `<img src="${escapeHtml(block.url)}" alt="${escapeHtml(block.captionText || '')}" />`;
        }
        break;

      case 'text':
      default:
        closeList();
        html += `<p>${escapeHtml(content)}</p>`;
        break;
    }
  }

  closeList();
  return html;
}

function escapeHtml(text) {
  if (!text) return '';
  // Don't double-escape if content already contains HTML
  if (/<[a-z][\s\S]*>/i.test(text)) return text;
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
