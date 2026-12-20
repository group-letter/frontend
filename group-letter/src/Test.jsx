import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import './App.css'
import TextUpdate from './Component/TextUpdate';
import { useParams } from 'react-router';
import TextCreate from './Component/TextCreate';
import modetype from './modetype';
// const data = {
//   data: {
//     "_id": "a",
//     "papaerId": 1,
//     "letter": [
//       {
//         "letterId": 1,
//         "sizeX": 50,
//         "sizeY": 50,
//         "positionX": 10,
//         "positionY": 10,
//         "rotation": 0,
//         "color": "ff0000",
//         "children":[]
//       },
//       {
//         "letterId": 2,
//         "sizeX": 50,
//         "sizeY": 50,
//         "positionX": 80,
//         "positionY": 80,
//         "rotation": 0,
//         "color": "000000"
//       },
//       {
//         "letterId": 3,
//         "sizeX": 60,
//         "sizeY": 60,
//         "positionX": 80,
//         "positionY": 80,
//         "rotation": 0,
//         "color": "0000ff"
//       }
//     ]
//   }
// }
function dataReducer(state, action) {
  switch (action.type) {
    case "init": {
      console.log(action)
      return action.payload
    }
    case modetype.LETTERMOVE: {
      const newState = state.filter(f => f !== action.payload)
      newState.push(action.payload)
      return newState
    }
    case modetype.LETTERCLICK: {
      const newState = state.map(it => it.id === action.payload.id ? action.payload : it)
      return newState
    }
    case modetype.LETTERCREATE: {
      const newState = [...state]
      newState.push(action.payload)
      return newState
    }
    case "delete": {
      const newState = state.filter(it => it.id !== action.id)
      return newState
    }
  }
}
function Test() {
  const { id } = useParams()
  const canvas_ref = useRef(null)
  const ctx_ref = useRef(null)
  const camera_ref = useRef({x: 0, y: 0, zoom: 1})
  // const [mode, setMode] = useState({ type: modetype_ref.current.NONE, data: null })
  const mode_ref = useRef({ type: modetype.NONE, data: null })
  const [letterCreate, setLetterCreate] = useState({type: mode_ref.current.type, positionX: 0, positionY: 0})
  const [letterClick, setLetterClick] = useState(null)
  const [data, dataDispatch] = useReducer(dataReducer, [])
  const [error, setError] = useState()

  const draw = useCallback(function draw() {
    const canvas = canvas_ref.current
    const ctx = ctx_ref.current
    const camera = camera_ref.current
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    // ctx.setTransform(camera.zoom * dpr, 0, 0, camera.zoom * dpr, camera.x * dpr, camera.y * dpr)
    ctx.setTransform(camera.zoom, 0, 0, camera.zoom, camera.x, camera.y)

    const step = 40
    const left = -camera.x / camera.zoom
    const top = -camera.y / camera.zoom
    const right = left + canvas.width / camera.zoom
    const bottom = top + canvas.height / camera.zoom
    ctx.strokeStyle = "#e2e2e2"
    ctx.lineWidth = 1 / camera.zoom
    ctx.beginPath()
    for (let x = Math.floor(left / step) * step; x < right; x += step) {
      ctx.moveTo(x, top)
      ctx.lineTo(x, bottom)
    }
    for (let y = Math.floor(top / step) * step; y < bottom; y += step) {
      ctx.moveTo(left, y)
      ctx.lineTo(right, y)
    }
    ctx.stroke()
    
    // const mode = mode_ref.current
    // const modetype = modetype_ref.current
    // const data = data_ref.current
    data.forEach(letter => {
      // console.log(letter)
      // if (letter.letter) {
        // ctx.save()
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.beginPath()
        ctx.textBaseline = "top"
        ctx.font = `${letter.size * camera.zoom}px cursive`
        ctx.fillStyle = `#${letter.color}`
        ctx.fillText(letter.letter, Math.round(letter.positionX * camera.zoom + camera.x), Math.round(letter.positionY * camera.zoom + camera.y))
        // if (mode.type === modetype.LETTERMOVE && mode.data.letter && letter === mode.data.letter) {
        //   ctx.strokeStyle = "#0d99ff"
        //   ctx.lineWidth = 5 / camera.zoom
        //   ctx.strokeRect(letter.text, Math.round(letter.positionX * camera.zoom + camera.x), Math.round(letter.positionY * camera.zoom + camera.y))
        // }
        // ctx.restore()
        ctx.closePath()
      // }
      // else {
      //   const path2d = new Path2D()
      //   ctx.fillStyle = `#${letter.color}`
      //   path2d.rect(letter.positionX, letter.positionY, letter.sizeX, letter.sizeY)
      //   if ((mode.type === modetype.LETTERMOVE || mode.type === modetype.LETTERCLICK) && mode.data.letter && letter === mode.data.letter) {
      //     ctx.strokeStyle = "#0d99ff"
      //     ctx.lineWidth = 5 / camera.zoom
      //     ctx.stroke(path2d)
      //   }
      //   ctx.fill(path2d)
      // }
    })
    // if (mode.type === modetype.LETTERCREATE && mode.data.letter) {
    //   const path2d = new Path2D()
    //   ctx.fillStyle = `#${mode.data.letter.color}`
    //   path2d.rect(mode.data.letter.positionX, mode.data.letter.positionY, mode.data.letter.sizeX, mode.data.letter.sizeY)
    //   ctx.strokeStyle = "#0d99ff"
    //   ctx.lineWidth = 5 / camera.zoom
    //   ctx.stroke(path2d)
    //   ctx.fill(path2d)
    // }
  }, [data])

  function screenToWorld(x, y) {
    const camera = camera_ref.current
    return {
      x: (x - camera.x) / camera.zoom,
      y: (y - camera.y) / camera.zoom
    }
  }

  const auto = useCallback(function auto() {
    const mode = mode_ref.current
    // const modetype = modetype_ref.current
    // console.log(mode)
    if (mode.data.auto) return
    function step() {
      if ((mode.type !== modetype.LETTERMOVE /*&& mode.type !== modetype.LETTERCREATE*/) || !mode.data.letter) {
        mode.data.auto = null
        return
      }
      
      const edgeMargin = 50
      const maxSpeed = 15
      let panX = 0
      let panY = 0

      if (mode.data.x < edgeMargin) {
        panX = maxSpeed * ((edgeMargin - mode.data.x) / edgeMargin)
      }
      else if (mode.data.x > window.innerWidth - edgeMargin) {
        panX = -maxSpeed * ((mode.data.x - (window.innerWidth - edgeMargin)) / edgeMargin)
      }

      if (mode.data.y < edgeMargin) {
        panY = maxSpeed * ((edgeMargin - mode.data.y) / edgeMargin)
      }
      else if (mode.data.y > window.innerHeight - edgeMargin) {
        panY = -maxSpeed * ((mode.data.y - (window.innerHeight - edgeMargin)) / edgeMargin)
      }

      const camera = camera_ref.current
      if (panX !== 0 || panY !== 0) {
        camera.x += panX
        camera.y += panY

        mode.data.letter.positionX -= panX / camera.zoom
        mode.data.letter.positionY -= panY / camera.zoom

        draw()
      }
      mode.data.auto = requestAnimationFrame(step)
      // setMode(prev => ({...prev, auto: requestAnimationFrame(step)}))
    }
    mode.data.auto = requestAnimationFrame(step)
    // setMode(prev => ({...prev, auto: requestAnimationFrame(step)}))
  }, [draw])
  
  // function isColliding(a, b) {
  //   return (
  //     a.positionX < b.positionX + b.sizeX &&
  //     a.positionX + a.sizeX > b.positionX &&
  //     a.positionY < b.positionY + b.sizeY &&
  //     a.positionY + a.sizeY > b.positionY
  //   )
  // }

  function getFrameAt(x, y) {
    // const data = data_ref.current
    const ctx = ctx_ref.current
    for (let i = data.length - 1; i >= 0; i--) {
      const f = data[i]
      let w, h
      // console.log(f)
      if (f.letter) {
        ctx.save()
        ctx.font = "64px cursive"
        w = ctx.measureText(f.letter).width
        h = 64
        ctx.restore()
      }
      else {
        w = f.sizeX
        h = f.sizeY
      }
      if (x >= f.positionX && x <= f.positionX + w && y >= f.positionY && y <= f.positionY + h) {
        return f
      }
    }
    return null
  }

  const paper = useCallback(async function paper(id) {
    await fetch(`http://localhost:8080/api/paper/${id}`)
    .then((response) => {
      if (!response.ok) {
        // console.log(response)
        // console.log(response.status)
        throw new Error("문제가 발생했습니다.\n" + `${response.status}, ${response.statusText}`)
      }
      return response.json()
    })
    .then((data) => {
      // data_ref.current = data
      // setData(data)
      dataDispatch({type: "init", payload: data.data.letter})
      console.log(data)
      // draw()
    })
    .catch((error) => {
      setError(error.message)
    })
  }, [])

  useEffect(() => {
    const canvas = canvas_ref.current

    if (canvas) {
      if (canvas.getContext) {
        ctx_ref.current = canvas.getContext('2d')
      }
      else {
        console.log("")
        return
      }
    }
    else {
      console.log("")
      return
    }

    function resize() {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      draw()
    }
    window.addEventListener("resize", resize)
    resize()

    return () => {
      window.removeEventListener("resize", resize)
    }
  }, [draw])
  
  useEffect(() => {
    let camera = camera_ref.current

    const mouseMove = (e) => {
      const mode = mode_ref.current
      // const modetype = modetype_ref.current
      const mouse = {x: e.clientX, y: e.clientY}
      // console.log(mode)
      // if (!mode) return
      switch (mode.type) {
        case modetype.DRAG: {
          camera.x += mouse.x - mode.data.x
          camera.y += mouse.y - mode.data.y
          mode.data = mouse
          draw()
          break
        }
        case modetype.LETTERMOVE: {
          const lettermove = screenToWorld(mouse.x, mouse.y)
          // const data = data_ref.current
          mode.data.x = mouse.x
          mode.data.y = mouse.y
          let nextX = Math.round(lettermove.x - mode.data.lettermove.x)
          let nextY = Math.round(lettermove.y - mode.data.lettermove.y)
          // const testX = { ...mode.data.letter, positionX: nextX }
          // const letters = data ?? []
          // const hitX = letters.find(f => f !== mode.data.letter && isColliding(testX, f))
          // if (hitX) {
          //   if (mode.data.letter.positionX < hitX.positionX) {
          //     nextX = hitX.positionX - mode.data.letter.sizeX
          //   }
          //   else {
          //     nextX = hitX.positionX + hitX.sizeX
          //   }
          // }
          mode.data.letter.positionX = nextX
          // const testY = { ...mode.data.letter, positionY: nextY}
          // const hitY = letters.find(f => f !== mode.data.letter && isColliding(testY, f))
          // if (hitY) {
          //   if (mode.data.letter.positionY < hitY.positionY) {
          //     nextY = hitY.positionY - mode.data.letter.sizeY
          //   }
          //   else {
          //     nextY = hitY.positionY +  hitY.sizeY
          //   }
          // }
          mode.data.letter.positionY = nextY
          draw()
          break
        }
        // case modetype.LETTERCREATE: {
        //   const world = screenToWorld(mouse.x, mouse.y)
        //   mode.data.x = mouse.x
        //   mode.data.y = mouse.y
        //   mode.data.letter.positionX = Math.round(Math.min(mode.data.worldx, world.x))
        //   mode.data.letter.positionY = Math.round(Math.min(mode.data.worldy, world.y))
        //   mode.data.letter.sizeX = Math.round(Math.abs(world.x - mode.data.worldx))
        //   mode.data.letter.sizeY = Math.round(Math.abs(world.y - mode.data.worldy))
        //   draw()
        //   break
        // }
      }
    }
    const mouseUp = () => {
      const mode = mode_ref.current
      // const modetype = modetype_ref.current
      switch (mode.type) {
        case modetype.LETTERMOVE: {
          if (mode.data.auto) {
            cancelAnimationFrame(mode.data.auto)
          }
          mode.type = modetype.NONE
          // console.log(mode.data)
          fetch(`http://localhost:8080/api/letter/${mode.data.letter.id}`, {
            method: "PATCH",
            headers: {
                'Content-Type': 'application/json; charset=UTF-8',
            },
            body: JSON.stringify({
              paper: id,
              positionX: Math.round(mode.data.letter.positionX),
              positionY: Math.round(mode.data.letter.positionY),
            }),
          })
          mode.data = null
          break
        }
        // case modetype.LETTERCREATE: {
        //   // const data = data_ref.current
        //   if (mode.data.letter) {
        //     if (mode.data.letter.sizeX > 0 && mode.data.letter.sizeY > 0 && !data.data.letter.some(f => isColliding(mode.data.letter, f))) {
        //       mode.data.letter.id = data.data.letter.length + 1
        //       setData({...data}.push(mode.data.letter))
        //       // data.data.letter.push()
        //     }
        //     draw()
        //   }
        //   if (mode.data.auto) {
        //     cancelAnimationFrame(mode.data.auto)
        //   }
        //   mode.type = modetype.NONE
        //   mode.data = null
        //   break
        // }
        case modetype.DRAG: {
          mode.type = modetype.NONE
          mode.data = null
          break
        }
      }
    }

    window.addEventListener("mousemove", mouseMove)
    window.addEventListener("mouseup", mouseUp)
    return () => {
      window.removeEventListener("mousemove", mouseMove)
      window.removeEventListener("mouseup", mouseUp)
    }
  }, [id, draw, data])

  useEffect(() => {
    paper(id)
  }, [id, paper])

  useEffect(() => {
    draw()
  }, [data, draw])

  const onMouseDown = (e) => {
    const mode = mode_ref.current
    // const modetype = modetype_ref.current
    const mouse = {x: e.clientX, y: e.clientY}
    const world = screenToWorld(mouse.x, mouse.y)
    const hit = getFrameAt(world.x, world.y)
    if (hit) {
      mode.type = modetype.LETTERMOVE
      mode.data = {letter: hit, lettermove: {x: world.x - parseInt(hit.positionX), y: world.y - parseInt(hit.positionY)}, auto: null, x: mouse.x, y: mouse.y}
      // setMode({type: modetype.LETTERMOVE, data: {letter: hit, lettermove: {x: world.x - parseInt(hit.positionX), y: world.y - parseInt(hit.positionY)}, auto: null, x: mouse.x, y: mouse.y}})
      // const data = data_ref.current
      // data.data.letter = data.data.letter.filter(f => f !== hit)
      // data.data.letter.push(hit)
      // const letters = data.filter(f => f !== hit)
      // letters.push(hit)
      // setData({data: {letter: letters}})
      dataDispatch({type: modetype.LETTERMOVE, payload: hit})
      auto()
    }
    else {
      setLetterClick(null)
      console.log("drag")
      mode.type = modetype.DRAG
      mode.data = {x: mouse.x, y: mouse.y}
      // setMode({type: modetype.DRAG, data: {x: mouse.x, y: mouse.y}})
      // mode.type = modetype.LETTERCREATE
      // mode.data = {letter: {
      //     "sizeX": 0,
      //     "sizeY": 0,
      //     "positionX": world.x,
      //     "positionY": world.y,
      //     "rotation": 0,
      //     "color": "000000",
      //   }, x: mouse.x, y: mouse.y, auto: null, worldx: world.x, worldy: world.y}
      // auto()
    }
  }

  const onWheel = (e) => {
    const camera = camera_ref.current
    // e.preventDefault()
    const zoom = Math.min(Math.max(camera.zoom * (e.deltaY < 0 ? 1.1 : 0.9), 0.2), 3)
    camera.x = e.clientX - (e.clientX - camera.x) * (zoom / camera.zoom)
    camera.y = e.clientY - (e.clientY - camera.y) * (zoom / camera.zoom)
    camera.zoom = zoom
    
    draw()
  }

  const onClick = (e) => {
    const mode = mode_ref.current
    // const modetype = modetype_ref.current
    switch (mode.type) {
      case modetype.NONE: {
        const mouse = {x: e.clientX, y: e.clientY}
        const world = screenToWorld(mouse.x, mouse.y)
        const hit = getFrameAt(world.x, world.y)
        if (hit) {
          // console.log(hit)
          mode.type = modetype.LETTERCLICK
          mode.data = {letter: hit}
          // setMode({type: modetype.LETTERCLICK, data: {letter: hit}})
          setLetterClick(hit)
          draw()
        }
      }
    }
  }

  const onDoubleClick = (e) => {
    const mode = mode_ref.current
    // const modetype = modetype_ref.current
    switch (mode.type) {
      case modetype.NONE: {
        const world = screenToWorld(e.clientX, e.clientY)
        const hit = getFrameAt(world.x, world.y)
        if (!hit) {
          mode.type = modetype.LETTERCREATE
          setLetterCreate({type: modetype.LETTERCREATE, positionX: world.x, positionY: world.y})
        }
    //     const text = prompt("입력")
    //     if (text) {
    //       mode.type = modetype.LETTERCREATE
    //       // setMode({...mode, type: modetype.LETTERCREATE})
    //       // const data = data_ref.current
    //       const letter = {
    //         "id": data.data.letter.length + 1,
    //         "positionX": world.x,
    //         "positionY": world.y,
    //         "rotation": 0,
    //         "letter": text,
    //         "color": "000000",
    //       }
    //       fetch("http://localhost:8080/api/letter", {
    //         method: "POST",
    //         headers: {
    //             'Content-Type': 'application/json; charset=UTF-8',
    //         },
    //         body: JSON.stringify({
    //           paper: id,
    //           letter: letter.letter,
    //           positionX: letter.positionX,
    //           positionY: letter.positionY,
    //           color: letter.color
    //         }),
    //       })
    //       data.data.letter.push(letter)
    //       mode.type = modetype.NONE
    //       // setMode({...mode, type: modetype.NONE})
    //       draw()
    //     }
        break
      }
    }
  }

  return (
    error ? <p style={{whiteSpace: "pre-line", textAlign: 'center'}}>{error}</p>
      : (
        <>
          <canvas ref={canvas_ref} onMouseDown={onMouseDown} onClick={onClick} onDoubleClick={onDoubleClick} onWheel={onWheel} id='myCanvas'></canvas>
          {letterCreate.type === modetype.LETTERCREATE && <TextCreate position={{positionX: letterCreate.positionX, positionY: letterCreate.positionY}} setLetterCretae={setLetterCreate} dataDispatch={dataDispatch} id={id} />}
          {letterClick && <TextUpdate key={letterClick.id} letter={letterClick} setLetterClick={setLetterClick} dataDispatch={dataDispatch} id={id}/>}
        </>
      )
  )
}

export default Test
/*
캔버스
  텍스트 
    생성
      폼 설계(화면 중앙 text input, 색상, 폰트, 크기 지정 폼)
        ENTER 시 작성
        ESC 시 취소
    수정
      텍스트 클릭 시 설정 폼 등장(화면 우측 하단)
        선택 해제 시 폼 제거
    삭제
      텍스트 클릭 후 Backspace 시 삭제 확인 폼 발생
      삭제 확인 폼

  작업
    undo
      Ctrl + z 시 실행 취소
    redo
      Ctrl + Shift + z 시 다시 실행
    기록
      기록 보기 버튼 클릭 시 현재까지 작성된 글들을 타임랩스 형식으로 보여주기
    저장
      현재 종이를 사진으로 저장

UI
  헤더
    Link
      내 정보 이동
      종이 생성
      회원가입·로그인 버튼
        로그인 시 비활성화
  페이지
    index
    회원가입·로그인
    내 정보
      내가 만든 모든 종이 보기
      내가 작성한 모든 글 보기
      탈퇴

기능
	


캔버스에서 "기록 보기" 버튼 클릭 시 현재까지 작성된 타임랩스 형식으로 보여주도록 개발
글자 클릭 시 속성 변경 프레임이 뜨고 색상, 폰트, 크기를 변경할 수 있도록 개발





움직이는 배경
블럭 생성
텍스트 생성
텍스트 작성 및 수정
블럭 삭제
블럭 선택
블럭 크기 조정
모드 선택 버튼
undo 및 redo
블럭 속성 변경 섹션



블럭 동시 수정 문제
*/
/* <div className="guide">
        <b>빈 공간 드래그:</b> 새 프레임 생성 &nbsp;|&nbsp;
        <b>프레임 드래그:</b> 위치 이동<br />
        <b>Space + 드래그:</b> 화면 이동 &nbsp;|&nbsp;
        <b>휠:</b> 확대·축소
      </div> */