export default function Navbar(){ //reuable Navbar component
    return(
        <nav className="flex items-center justify-between px-10 py-6">
          <h2 className="text-2xl font-bold">
            Meterline
          </h2>
          <button className="rounded-lg border border-slate-600 px-5 py-2">
            Get Started
          </button>
        </nav>
    );

}