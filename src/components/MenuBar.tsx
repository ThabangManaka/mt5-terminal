export function MenuBar() {
  const menus = ['File', 'View', 'Insert', 'Charts', 'Tools', 'Window', 'Help']

  return (
    <header className="menu-bar">
      <strong>MT5 Terminal</strong>
      <nav>
        {menus.map((item) => (
          <button key={item} type="button">
            {item}
          </button>
        ))}
      </nav>
      <span className="account">Demo · Hedge · 10000 USD</span>
    </header>
  )
}
