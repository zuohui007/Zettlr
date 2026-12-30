/**
 * @ignore
 * BEGIN HEADER
 *
 * Contains:        Clipboard table paste tests
 * CVM-Role:        TESTING
 * Maintainer:      Hendrik Erz
 * License:         GNU GPL v3
 *
 * Description:     Verifies table-only clipboard HTML and ordinary HTML paste.
 *
 * END HEADER
 */

import { strictEqual } from 'assert'
import html2md from 'source/common/util/html-to-md'
import prepareClipboardTable from 'source/common/util/prepare-clipboard-table'

describe('prepareClipboardTable', function () {
  it('uses the first row of a standalone data-cell table as the Markdown header', async function () {
    const html = '<table><tr><td>Name</td><td>Value</td></tr><tr><td>A|B</td><td></td></tr></table>'
    const result = await html2md(prepareClipboardTable(html))
    strictEqual(result, '| Name | Value |\n| ---- | ----- |\n| A\\|B |       |\n')
  })

  it('handles a spreadsheet wrapper and leaves an existing header intact', async function () {
    const wrapped = '<html><body><!--StartFragment--><div><table><tr><td>Sample</td><td>Count</td></tr><tr><td>A</td><td>2</td></tr></table></div><!--EndFragment--></body></html>'
    const result = await html2md(prepareClipboardTable(wrapped), true)
    strictEqual(result, '| Sample | Count |\n| ------ | ----- |\n| A      | 2     |\n')

    const headed = '<table><tr><th>Name</th></tr><tr><td>A</td></tr></table>'
    strictEqual(prepareClipboardTable(headed), headed)
  })

  it('leaves mixed content and nested tables to the normal converter', function () {
    const paragraph = '<p>Intro</p><table><tr><td>A</td></tr></table>'
    const nested = '<table><tr><td><table><tr><td>A</td></tr></table></td></tr></table>'
    strictEqual(prepareClipboardTable(paragraph), paragraph)
    strictEqual(prepareClipboardTable(nested), nested)
  })
})
