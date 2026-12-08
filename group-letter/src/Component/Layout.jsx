import { Link, Outlet } from "react-router";
import style from "../css/Layout.module.css"

export default function Layout({image}) {
    return (
        <>
            <header>
                <Link to={"/my"} className={style.link}><img className={style.profile_image} src={image} alt="내 사진" /></Link>
            </header>
            <Outlet />
        </>
    )
}