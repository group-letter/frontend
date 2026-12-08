import { useEffect } from 'react'
import './App.css'
import TextCreate from './Component/TextCreate';
const data = {
  data: {
    "_id": "a",
    "papaerId": 1,
    "letter": [
      {
        "letterId": 1,
        "sizeX": 50,
        "sizeY": 50,
        "positionX": 10,
        "positionY": 10,
        "rotation": 0,
        "color": "ff0000",
        "children":[]
      },
      {
        "letterId": 2,
        "sizeX": 50,
        "sizeY": 50,
        "positionX": 80,
        "positionY": 80,
        "rotation": 0,
        "color": "000000"
      },
      {
        "letterId": 3,
        "sizeX": 60,
        "sizeY": 60,
        "positionX": 80,
        "positionY": 80,
        "rotation": 0,
        "color": "0000ff"
      }
    ]
  }
}
function Test() {
  useEffect(() => {
    const canvas = document.getElementById('myCanvas');
    var ctx = null;

    if (canvas) {
      if (canvas.getContext) {
        ctx = canvas.getContext('2d')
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

    let camera = {x: 0, y: 0, zoom: 1}

    function resize() {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      draw()
    }
    window.addEventListener("resize", resize)
    resize()
    
    function draw() {
      // const dpr = window.devicePixelRatio || 1
      // ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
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
      
      data.data.letter.forEach(letter => {
        // console.log(letter)
        if (letter.text) {
          // ctx.save()
          ctx.setTransform(1, 0, 0, 1, 0, 0)
          ctx.beginPath()
          ctx.textBaseline = "top"
          ctx.font = `${48 * camera.zoom}px sans-serif`
          ctx.fillStyle = `#${letter.color}`
          ctx.fillText(letter.text, Math.round(letter.positionX * camera.zoom + camera.x), Math.round(letter.positionY * camera.zoom + camera.y))
          // ctx.restore()
          ctx.closePath()
        }
        else {
          const path2d = new Path2D()
          ctx.fillStyle = `#${letter.color}`
          path2d.rect(letter.positionX, letter.positionY, letter.sizeX, letter.sizeY)
          ctx.fill(path2d)
        }
      })
    }

    function screenToWorld(x, y) {
      return {
        x: (x - camera.x) / camera.zoom,
        y: (y - camera.y) / camera.zoom
      }
    }
    
    const modetype = Object.freeze({
      NONE: "NONE",
      DRAG: "DRAG",
      LETTERMOVE: "LETTERMOVE",
      LETTERCREATE: "LETTERCREATE",
    })
    let mode = { type: modetype.NONE, data: null }
    function auto() {
      if (mode.data.auto) return
      function step() {
        if (mode.type !== modetype.LETTERMOVE || !mode.data.letter) {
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

        if (panX !== 0 || panY !== 0) {
          camera.x += panX
          camera.y += panY

          mode.data.letter.positionX -= panX / camera.zoom
          mode.data.letter.positionY -= panY / camera.zoom

          draw()
        }
        mode.data.auto = requestAnimationFrame(step)
      }
      mode.data.auto = requestAnimationFrame(step)
    }
    canvas.addEventListener("mousedown", (e) => {
      const mouse = {x: e.clientX, y: e.clientY}
      const world = screenToWorld(mouse.x, mouse.y)
      const hit = ((x, y) => {
        for (let i = data.data.letter.length - 1; i >= 0; i--) {
          const f = data.data.letter[i]
          let w, h
          // console.log(f)
          if (f.text) {
            ctx.save()
            ctx.font = "48px cursive"
            w = ctx.measureText(f.text).width
            h = 48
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
      })(world.x, world.y)
      if (hit) {
        mode.type = modetype.LETTERMOVE
        mode.data = {letter: hit, lettermove: {x: world.x - parseInt(hit.positionX), y: world.y - parseInt(hit.positionY)}, auto: null, x: mouse.x, y: mouse.y}
        auto()
      }
      else {
        // console.log("drag")
        mode.type = modetype.DRAG
        mode.data = {x: e.clientX, y: e.clientY}
      }
    })
    function isColliding(a, b) {
      return (
        a.positionX < b.positionX + b.sizeX &&
        a.positionX + a.sizeX > b.positionX &&
        a.positionY < b.positionY + b.sizeY &&
        a.positionY + a.sizeY > b.positionY
      )
    }
    window.addEventListener("mousemove", (e) => {
      const mouse = {x: e.clientX, y: e.clientY}
      switch (mode.type) {
        case modetype.DRAG: {
          camera.x += e.clientX - mode.data.x
          camera.y += e.clientY - mode.data.y
          mode.data = mouse
          draw()
          break
        }
        case modetype.LETTERMOVE: {
          const lettermove = screenToWorld(mouse.x, mouse.y)
          mode.data.x = mouse.x
          mode.data.y = mouse.y
          let nextX = Math.round(lettermove.x - mode.data.lettermove.x)
          let nextY = Math.round(lettermove.y - mode.data.lettermove.y)
          const testX = { ...mode.data.letter, positionX: nextX }
          const hitX = data.data.letter.find(f => f !== mode.data.letter && isColliding(testX, f))
          if (hitX) {
            if (mode.data.letter.positionX < hitX.positionX) {
              nextX = hitX.positionX - mode.data.letter.sizeX
            }
            else {
              nextX = hitX.positionX + hitX.sizeX
            }
          }
          mode.data.letter.positionX = nextX
          const testY = { ...mode.data.letter, positionY: nextY}
          const hitY = data.data.letter.find(f => f !== mode.data.letter && isColliding(testY, f))
          if (hitY) {
            if (mode.data.letter.positionY < hitY.positionY) {
              nextY = hitY.positionY - mode.data.letter.sizeY
            }
            else {
              nextY = hitY.positionY +  hitY.sizeY
            }
          }
          mode.data.letter.positionY = nextY
          draw()
          break
        }
      }
    })
    window.addEventListener("mouseup", () => {
      if (mode.type === modetype.LETTERMOVE) {
        if (mode.data.auto) {
          cancelAnimationFrame(mode.data.auto)
        }
      }
      mode.type = modetype.NONE
      mode.data = null
    })
    // canvas.addEventListener("click", (e) => {
    //   console.log(mode.type)
    // })
    canvas.addEventListener("dblclick", (e) => {
      const world = screenToWorld(e.clientX, e.clientY)
      switch (mode.type) {
        case modetype.NONE: {
          const text = prompt("입력")
          if (text) {
            mode.type = modetype.LETTERCREATE
            data.data.letter.push({
              "letterId": 3,
              "positionX": world.x,
              "positionY": world.y,
              "rotation": 0,
              "text": text,
              "color": "000000",
            })
            draw()
          }
          break
        }
      }
    })

    canvas.addEventListener("wheel", (e) => {
      e.preventDefault()
      const zoom = Math.min(Math.max(camera.zoom * (e.deltaY < 0 ? 1.1 : 0.9), 0.2), 3)
      camera.x = e.clientX - (e.clientX - camera.x) * (zoom / camera.zoom)
      camera.y = e.clientY - (e.clientY - camera.y) * (zoom / camera.zoom)
      camera.zoom = zoom
      
      draw(data)
    }, {passive: false})
  }, [])
  return (
    <>
      <canvas id='myCanvas'></canvas>
      <TextCreate />
    </>
  )
}

export default Test
/*
움직이는 배경
블럭 생성
텍스트 생성
텍스트 작성 및 수정
블럭 삭제
블럭 선택
*/
/* <div className="guide">
        <b>빈 공간 드래그:</b> 새 프레임 생성 &nbsp;|&nbsp;
        <b>프레임 드래그:</b> 위치 이동<br />
        <b>Space + 드래그:</b> 화면 이동 &nbsp;|&nbsp;
        <b>휠:</b> 확대·축소
      </div> */