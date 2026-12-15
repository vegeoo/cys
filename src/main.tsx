import React from "react"
import ReactDOM from "react-dom/client"
import "pretendard/dist/web/static/Pretendard-Regular.css"
import "pretendard/dist/web/static/Pretendard-Medium.css"
import "pretendard/dist/web/static/Pretendard-SemiBold.css"
import "@fontsource/noto-serif-kr/300.css"
import "@fontsource/noto-serif-kr/400.css"
import "@fontsource/noto-serif-kr/500.css"
import App from "./App"
import "./index.css"

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
