import { useRef, useState } from "react"
import { useNavigate } from "react-router"

export default function Home() {
    const ct = Object.freeze({
        NONE: "NONE",
        CREATING: "CREATING"
    })
    const [c, sc] = useState(ct.NONE)
    const navigate = useNavigate()
    const onClick = () => {
        sc(ct.CREATING)
        fetch("http://localhost:8080/api/paper", {
            method: "POST",
            headers: {
                'Content-Type': 'application/json; charset=UTF-8',
            },
            body: JSON.stringify({
                title: prompt("롤링페이퍼 제목")
            }),
        })
        .then((response) => (response.json()))
        .then((data) => {
            console.log(data)
            navigate(`/paper/${data.data.id}`)
        })
    }
    if ( c === ct.NONE ) {
        return <button onClick={onClick}>롤링페이퍼 생성하기</button>
    }
    else if ( c === ct.CREATING ) {
        return <p>롤링페이퍼가 생성중입니다...</p>
    }
    else {
        return <p>알 수 없는 문제가 발생하였습니다. 새로고침(F5)해주세요.</p>
    }
}