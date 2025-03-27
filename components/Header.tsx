import Image from "next/image"
import Link from "next/link"

export default function Header() {

    return (
        <>
            <header className="flex justify-center mb-24">
                <div>
                    <Link href="/">
                        <Image src={"/images/logo_header_transparent.png"} alt={"Logo"} height={200} width={150}></Image>
                    </Link>
                </div>
            </header>
        </>
    )
}