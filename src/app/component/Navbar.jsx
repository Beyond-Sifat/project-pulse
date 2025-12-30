import Link from "next/link";

const Navbar = () => {
    return (
        <nav className="w-full bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
            <Link href="/" className="text-xl font-semibold">ProjectPulse</Link>

            <div className="space-x-4">
                <Link href="/login" className="hover:text-slate-300">
                    Login
                </Link>
            </div>
        </nav>
    );
};

export default Navbar;
