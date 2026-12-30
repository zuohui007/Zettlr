/**
 * @ignore
 * BEGIN HEADER
 *
 * Contains:        HTML table preparation for Markdown paste
 * CVM-Role:        Utility function
 * Maintainer:      Hendrik Erz
 * License:         GNU GPL v3
 *
 * Description:     Uses the first row as a header when a copied table has
 *                  only data cells, avoiding an empty generated Markdown header.
 *
 * END HEADER
 */

/**
 * Only a standalone table is treated as a table paste. Spreadsheet clipboard
 * HTML may wrap it in one or more divs, but surrounding content must keep its
 * normal HTML-to-Markdown conversion.
 */
export default function prepareClipboardTable (html: string): string {
  const document = new DOMParser().parseFromString(html, 'text/html')
  let element: Element = document.body
  while (element.children.length === 1) {
    const child = element.firstElementChild!
    if (element.textContent?.trim() !== child.textContent?.trim()) {
      return html
    }
    if (child.tagName === 'TABLE') {
      if (child.querySelector('table') !== null) {
        return html
      }
      const firstRow = child.querySelector('tr')
      if (firstRow === null || firstRow.querySelector('th') !== null) {
        return html
      }
      for (const cell of Array.from(firstRow.children)) {
        if (cell.tagName !== 'TD') {
          return html
        }
        const header = document.createElement('th')
        for (const attribute of Array.from(cell.attributes)) {
          header.setAttribute(attribute.name, attribute.value)
        }
        header.innerHTML = cell.innerHTML
        cell.replaceWith(header)
      }
      return child.outerHTML
    }
    if (child.tagName !== 'DIV' && child.tagName !== 'SECTION') {
      break
    }
    element = child
  }
  return html
}
