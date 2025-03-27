import Image from "next/image"

export default function Header() {

    return (
        <>
            <header className="flex justify-center">
                <div>
                    <Image src={"/images/logo_header_transparent.png"} alt={"Logo"} height={100} width={100}></Image>
                </div>
            </header>
        </>
    )
}