// A private per-chapter notebook. Only the explicit copy button writes to the clipboard.
;(() => {
  const key = (book, chapter) =>
    'hanner.plans.v1.' + book.id + '/' + chapter.folder
  function saved(book, chapter) {
    try {
      return JSON.parse(localStorage.getItem(key(book, chapter))) || {}
    } catch {
      return {}
    }
  }
  window.planStatus = (book, chapter) => saved(book, chapter).status || ''
  window.planActivity = (book, chapter, trigger) => {
    const dialog = document.createElement('dialog')
    dialog.className = 'planner'
    dialog.setAttribute('aria-labelledby', 'planner-heading')
    dialog.innerHTML = `
      <form>
        <div class="plan-title"><h2 id="planner-heading">Plan an activity</h2><button type="button" data-close aria-label="Close planner">Close ✕</button></div>
        <p class="context"></p>
        <div class="fields">
          <label>Section or example<input name="section" placeholder="Optional"></label>
          <label>PDF page(s)<input name="pages" placeholder="Optional"></label>
        </div>
        <label>What would you like to explore?
          <textarea name="goal" rows="3" placeholder="Describe a question, a difficulty, or your own idea. Use any teaching method or tool."></textarea>
        </label>
        <div class="fields">
          <label>Stage<select name="status"><option>Draft</option><option>Preview</option><option>Changes requested</option><option>Approved</option><option>Delivered</option></select></label>
          <label>Delivery preference<select name="delivery"><option>Local preview only</option><option>Local Git commit</option><option>Push to GitHub</option><option>Ask me first</option></select></label>
        </div>
        <label>Feedback or next step<input name="next" placeholder="Optional. What should change or stay the same?"></label>
        <label>Request to paste into chat<textarea readonly rows="6" data-request></textarea></label>
        <div class="plan-title"><span data-info role="status"></span><button class="plan" type="button" data-copy>Copy request</button></div>
        <p class="privacy">Drafts stay in this browser for each chapter or topic. Nothing is sent or published here. Leave out personal details.</p>
      </form>`
    const find = (s) => dialog.querySelector(s)
    const context = [book.title, book.subtitle, chapter.title]
      .filter(Boolean)
      .join(' · ')
    find('.context').textContent = context
    const form = find('form'),
      output = find('[data-request]'),
      info = find('[data-info]')
    const existing = {
      section: chapter.topic?.title,
      pages: chapter.topic?.pdf,
      ...saved(book, chapter),
    }
    for (const el of form.elements)
      if (el.name && existing[el.name] != null) el.value = existing[el.name]
    function sync(store) {
      const v = Object.fromEntries(new FormData(form))
      output.value = [
        context,
        'Source folder: ' +
          book.folder +
          '/' +
          (chapter.topic?.folder || chapter.folder),
        v.section.trim() ? 'Section: ' + v.section.trim() : '',
        v.pages.trim() ? 'PDF: ' + v.pages.trim() : '',
        'Stage: ' +
          v.status +
          '. ' +
          (v.goal.trim() ||
            'Suggest a suitable starting point in this chapter.'),
        v.next.trim() ? 'Feedback: ' + v.next.trim() : '',
        'Please check the relevant workbook pages. Work on this request only.',
        'Delivery: ' +
          v.delivery +
          '.' +
          (v.delivery === 'Push to GitHub'
            ? ' Agree on the repository and branch before sharing.'
            : ''),
      ]
        .filter(Boolean)
        .join('\n')
      if (store)
        try {
          localStorage.setItem(key(book, chapter), JSON.stringify(v))
          info.textContent = 'Saved on this device'
          if (trigger) trigger.textContent = 'Plan activity · ' + v.status
        } catch {
          info.textContent = 'Storage unavailable. Copy before closing.'
        }
    }
    form.onsubmit = (e) => e.preventDefault()
    form.oninput = () => sync(true)
    find('[data-copy]').onclick = async () => {
      sync(true)
      try {
        await navigator.clipboard.writeText(output.value)
        info.textContent = 'Copied. Paste into your chat.'
      } catch {
        output.select()
        info.textContent = 'Press Command+C or Ctrl+C to copy.'
      }
    }
    find('[data-close]').onclick = () => dialog.close()
    dialog.onclose = () => dialog.remove()
    sync(false)
    document.body.append(dialog)
    dialog.showModal()
  }
})()
