import Link from "next/link";
import Image from "next/image";

export default function Header() {
    return (
        <header className="px-6 mt-4 pb-4 border-b border-zinc-600">
            <div className="flex items-center space-x-4">
                <Link href="/">
                    <Image
                        src="/images/darkmode_logo.png"
                        alt="Logo"
                        width={100}
                        height={40}
                        priority
                    />
                </Link>
                <Link
                    href="/about"
                    className="hover:underline text-sm font-medium"
                >
                    About
                </Link>
            </div>
        </header>
    );
}
