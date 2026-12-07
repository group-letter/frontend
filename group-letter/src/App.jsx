import { useEffect } from 'react'
import './App.css'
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
        "color": "ff0000"
      },
      {
        "letterId": 2,
        "sizeX": 50,
        "sizeY": 50,
        "positionX": 80,
        "positionY": 80,
        "rotation": 0,
        "color": "000000"
      }
    ]
  }
}
function App() {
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
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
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
      
      data.data.letter.map(letter => {
        // console.log(letter)
        const path2d = new Path2D()
        ctx.fillStyle = `#${letter.color}`
        path2d.rect(letter.positionX, letter.positionY, letter.sizeX, letter.sizeY)
        ctx.fill(path2d)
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
    })
    let mode = { type: modetype.NONE, data: null }
    canvas.addEventListener("mousedown", (e) => {
      const world = screenToWorld(e.clientX, e.clientY)
      const hit = ((x, y) => {
        for (let i = data.data.letter.length - 1; i >= 0; i--) {
          const f = data.data.letter[i]
          if (x >= f.positionX && x <= f.positionX + f.sizeX && y >= f.positionY && y <= f.positionY + f.sizeY) {
            return f
          }
        }
        return null
      })(world.x, world.y)
      if (hit) {
        console.log(hit)
        mode.type = modetype.LETTERMOVE
        mode.data = hit
      }
      else {
        console.log("drag")
        mode.type = modetype.DRAG
        mode.data = {x: e.clientX, y: e.clientY}
      }
    })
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
          // let letterhit = true
          // for (let i = 0; i < data.data.letter.length; i++) {
          //   const f = data.data.letter[i]
          //   if (lettermove.x >= f.positionX && lettermove.x <= f.positionX + f.sizeX && lettermove.y >= f.positionY && lettermove.y <= f.positionY + f.sizeY) {
          //     letterhit = false
          //     break
          //   }
          // }
          // if (letterhit) {
            mode.data.positionX = lettermove.x
            mode.data.positionY = lettermove.y
            draw()
          // }
          break
        }
      }
    })
    window.addEventListener("mouseup", () => {
      mode.type = modetype.NONE
      mode.data = null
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
      {/* <div className="guide">
        <b>빈 공간 드래그:</b> 새 프레임 생성 &nbsp;|&nbsp;
        <b>프레임 드래그:</b> 위치 이동<br />
        <b>Space + 드래그:</b> 화면 이동 &nbsp;|&nbsp;
        <b>휠:</b> 확대·축소
      </div> */}
      <canvas id='myCanvas'></canvas>
    </>
  )
}

export default App
