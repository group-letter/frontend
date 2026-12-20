import { useRef, useState } from "react"
import style from "../css/TextCreate.module.css"
import modetype from "../modetype"

export default function TextCreate({position, setLetterCretae, dataDispatch, id}) {
    const [disabled, setDisabled] = useState(false)
    const [letter, setLetter] = useState({letter: "", color: "000000", font: "cursive", size: 32})
    const onChange = (e) => {
        setLetter({...letter, letter: e.target.value})
    }
    const onClick = async () => {
        if (disabled === false) {
            if (letter.letter.trim().length !== 0) {
                setDisabled(true)
                console.log({...position})
                try {
                    const response = await fetch("http://localhost:8080/api/letter", {
                        method: "POST",
                        headers: {
                            'Content-Type': 'application/json; charset=UTF-8',
                        },
                        body: JSON.stringify({
                            paper: id,
                            ...letter,
                            ...position,
                        }),
                    })
                    const data = await response.json()
                    console.log("생성", data)
                    dataDispatch({type: modetype.LETTERCREATE, payload: {...data.data}})
                    setLetterCretae({type: modetype.NONE, positionX: 0, positionY: 0})
                }
                catch (error) {
                    setDisabled(false)
                    console.log(error)
                }
            }
            else {
                alert("1자 이상")
            }
        }
        else {
            alert("처리중")
        }
    }
    const onBlur = (e) => {
        setLetter({...letter, color: e.target.value.replace(/^#/, "")})
    }
    const colorOnChange = (e) => {
        setLetter({...letter, color: e.target.value.replace(/^#/, "")})
    }
    const onClickCancel = () => {
        setDisabled(true)
        setLetterCretae({type: modetype.NONE, positionX: 0, positionY: 0})
    }
    const fontOnChange = (e) => {
        setLetter({...letter, font: e.target.value})
    }
    const sizeOnChange = (e) => {
        setLetter({...letter, size: e.target.value})
    }
    return (
        <div className={style.div}>
            <p>텍스트 생성</p>
            <span style={{fontFamily: letter.font, color: `#${letter.color}`, fontSize: `${letter.size}px`}}>{letter.letter}</span>
            <input type="text" value={letter.letter} onChange={onChange} autoFocus/>
            <input type="color" value={`#${letter.color}`} onChange={colorOnChange} onBlur={onBlur}/>
            <input type="range" min={32} max={64} step={1} onChange={sizeOnChange} value={letter.size}/>
            <label htmlFor="">{letter.size}</label>
            <select onChange={fontOnChange}>
                <option selected>cursive</option>
                <option>math</option>
            </select>
            <button onClick={onClick}>{disabled ? "처리중" : "작성"}</button>
            <button onClick={onClickCancel}>취소</button>
        </div>
    )
}