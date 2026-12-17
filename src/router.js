const current = () => location.pathname.replace(/\/$/, '') || '/'
let render
export function go(path, replace = false) {
  history[replace ? 'replaceState' : 'pushState'](null, '', path)
  render()
}
export function mountRouter(routes) {
  render = () => {
    const path = current()
    if (!Object.hasOwn(routes, path)) return go('/', true)
    document.querySelector('dialog[open]')?.close()
    document.title = routes[path].title + ' · DON®'
    routes[path].show()
    window.scrollTo(0, 0)
  }
  window.addEventListener('popstate', render)
  render()
}
