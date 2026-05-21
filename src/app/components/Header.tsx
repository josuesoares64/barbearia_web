"use client";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import Menu from "./menu";
import { FiLogOut } from "react-icons/fi";

const Header = ({ shop, custom }: { shop?: any, custom?: any }) => {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const slug = params?.slug as string;

  const isDashboard = pathname.includes("/dashboard");
  const displayName = shop?.name || "Barbearia";

  const handleLogout = () => {
    router.push("/login");
  };

  return (
    <header className="fixed top-0 left-0 w-full h-[70px] bg-black/95 backdrop-blur-md text-white flex items-center justify-between px-4 sm:px-8 z-[100] border-b border-zinc-900">
      
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <Link href={slug ? `/${slug}` : "/"} className="flex items-center gap-3 min-w-0">
          {custom?.logo_url && (
            <img
              src={custom.logo_url}
              alt={displayName}
              className="h-9 w-9 rounded-full object-cover border border-zinc-800 shrink-0"
            />
          )}
          <h1
            className="text-sm sm:text-xl text-white font-black uppercase tracking-tighter italic truncate transition-colors"
            onMouseEnter={e => (e.currentTarget.style.color = "var(--color-primary)")}
            onMouseLeave={e => (e.currentTarget.style.color = "")}
          >
            {displayName}
          </h1>
        </Link>
      </div>

      <div className="flex items-center gap-3 sm:gap-6 ml-4">
        {!isDashboard ? (
          <Link 
            href={`/${slug}/agendamento`}
            className="whitespace-nowrap px-4 py-2 text-white font-black rounded-sm uppercase text-[10px] tracking-widest active:scale-95 transition-all"
            style={{
              backgroundColor: "var(--color-primary)",
              boxShadow: "0 0 15px color-mix(in srgb, var(--color-primary) 20%, transparent)",
            }}
          >
            Agendar
          </Link>
        ) : (
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 font-black text-red-500 border border-red-500/30 text-[10px] uppercase"
          >
            login
            <FiLogOut size={16} />
          </button>
        )}

        {!isDashboard && <Menu slug={slug} />}
      </div>
    </header>
  );
};

export default Header;