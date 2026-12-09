import { useEffect } from "react"
import style from "../css/TextCreate.module.css"

export default function TextCreate() {
    useEffect(() => {
        const canvas = document.getElementById("myCanvas")
        const div = document.getElementById("div")
        let isDragging = false
        let offsetX, offsetY
        div.addEventListener("mousedown", (e) => {
            isDragging = true
            offsetX = e.clientX - div.offsetLeft
            offsetY = e.clientY - div.offsetTop
        })
        function setPosition(x, y) {
            div.style.left = `${Math.max(10, Math.min(x, Math.max(10, canvas.width - 10 - div.offsetWidth)))}px`
            div.style.top = `${Math.max(10, Math.min(y, Math.max(10, canvas.height - 10 - div.offsetHeight)))}px`
        }
        document.addEventListener("mousemove", (e) => {
            if (!isDragging) return

            setPosition(e.clientX - offsetX, e.clientY - offsetY)
        })
        document.addEventListener("mouseup", () => {
            isDragging = false
        })
        window.addEventListener("resize", () => {
            setPosition(div.offsetLeft, div.offsetTop)
        })
    }, [])
    return (
        <div id="div" className={style.div}>
            <input type="text"></input>
            <input type="color"></input>
        </div>
    )
}