import { useEffect, useRef, useState } from "react"
import style from "../css/TextUpdate.module.css"
import modetype from "../modetype"

export default function TextUpdate({letter, setLetterClick, dataDispatch, id}) {
    // const div_ref = useRef(null)
    const [disabled, setDisabled] = useState(false)
    const [letterUpdate, setLetterUpdate] = useState(letter)
    // const move_ref = useRef({move: false, offsetX: 0, offsetY: 0})

    // useEffect(() => {
    //     const div = div_ref.current
    //     function setPosition(x, y) {
    //         div.style.left = `${Math.max(10, Math.min(x, Math.max(10, canvas.width - 10 - div.offsetWidth)))}px`
    //         div.style.top = `${Math.max(10, Math.min(y, Math.max(10, canvas.height - 10 - div.offsetHeight)))}px`
    //     }
    //     document.addEventListener("mousemove", (e) => {
    //         if (!move_ref.current.move) return

    //         setPosition(e.clientX - move_ref.current.offsetX, e.clientY - move_ref.current.offsetY)
    //     })
    //     document.addEventListener("mouseup", () => {
    //         move_ref.current.move = false
    //     })
    //     window.addEventListener("resize", () => {
    //         setPosition(div.offsetLeft, div.offsetTop)
    //     })
    // }, [])
    // const mouseDown = (e) => {
    //     move_ref.current = {move: true, offsetX: e.clientX - div_ref.current.offsetLeft, offsetY: e.clientY - div_ref.current.offsetTop}
    // }
    const textOnChange = (e) => {
        setLetterUpdate({...letterUpdate, letter: e.target.value})
    }
    const colorOnChange = (e) => {
        setLetterUpdate({...letterUpdate, color: e.target.value.replace(/^#/, "")})
    }
    const sizeOnChange = (e) => {
        setLetterUpdate({...letterUpdate, size: e.target.value})
    }
    const fontOnChange = (e) => {
        setLetterUpdate({...letterUpdate, font: e.target.value})
    }
    const deleteOnClick = async () => {
        if (disabled === false) {
            setDisabled(true)
            try {
                const response = await fetch(`http://localhost:8080/api/letter/${letter.id}`, {
                    method: "DELETE",
                    headers: {
                        'Content-Type': 'application/json; charset=UTF-8',
                    },
                    body: JSON.stringify({
                        paper: id,
                    }),
                })
                if (response.ok) {
                    dataDispatch({type: "delete", id: letter.id})
                    setLetterClick(null)
                }
            }
            catch (error) {
                setDisabled(false)
                console.log(error)
            }
        }
        else {
            alert("처리중")
        }
    }
    const onClick = async () => {
        if (disabled === false) {
            setDisabled(true)
            try {
                const response = await fetch(`http://localhost:8080/api/letter/${letter.id}`, {
                    method: "PATCH",
                    headers: {
                        'Content-Type': 'application/json; charset=UTF-8',
                    },
                    body: JSON.stringify({
                        paper: id,
                        ...letterUpdate,
                    }),
                })
                const data = await response.json()
                dataDispatch({type: modetype.LETTERCLICK, payload: {...data.data}})
                setLetterClick(null)
            }
            catch (error) {
                setDisabled(false)
                console.log(error)
            }
        }
        else {
            alert("처리중")
        }
    }
    return (
        <div /*ref={div_ref}*/ id="div" className={style.div} /*onMouseDown={mouseDown}*/>
            <input style={{fontFamily: letterUpdate.font, color: `#${letterUpdate.color}`, fontSize: `${letterUpdate.size}px`}} type="text" value={letterUpdate.letter} onChange={textOnChange}></input>
            <input type="color" value={`#${letterUpdate.color}`} onChange={colorOnChange}></input>
            <input type="range" min={32} max={64} step={1} onChange={sizeOnChange} value={letterUpdate.size}/>
            <select onChange={fontOnChange}>
                <option selected>cursive</option>
                <option>math</option>
            </select>
            <button onClick={onClick}>{disabled ? "처리중" : "작성"}</button>
            <button onClick={deleteOnClick}>{disabled ? "처리중" : "삭제"}</button>
        </div>
    )
}