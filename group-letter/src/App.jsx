import { Route, Routes } from "react-router"
import Layout from "./Component/Layout"
import NotFound from "./page/NotFound"
import Test from "./Test.jsx"
// import TestBackup from "./Test.backup.jsx"
import Home from "./page/Home"

function App() {
    return (
        <Routes>
            <Route path="/" element={<Layout/>}>
                <Route index element={<Home />}/>
                <Route path="paper/:id" element={<Test />}/>
                {/* <Route path="paper/:id" element={<TestBackup />}/> */}
                {/* <Route path="my" element={<p>my</p>}/> */}
            </Route>
            <Route path="*" element={<NotFound what="페이지를"/>}/>
        </Routes>
    )
}

export default App
