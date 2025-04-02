import Image from "next/image"
import Link from "next/link"

export default function Header() {

    return (
        <>
            <header className="px-10">
                <div>
                    <Link href="/">
                        <Image src={"/images/darkmode_logo.png"} alt={"Logo"} height={100} width={150}></Image>
                    </Link>
                </div>
            </header>
        </>
    )
}