import { createRoot } from "react-dom/client"
import { App } from "../App"
import "virtual:destyler.css"
import "virtual:uno.css"

createRoot(document.querySelector("#app")!).render(<App engine="UnoCSS" />)
