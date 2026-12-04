import { createRoot } from "react-dom/client"
import { App } from "../App"
import "virtual:destyler.css"
import "./app.css"

createRoot(document.querySelector("#app")!).render(
  <App engine="Tailwind CSS" />,
)
