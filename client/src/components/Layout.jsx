import Sidebar from './Sidebar';

const Layout = ({ children }) => {
    return (
        <div className="flex h-screen bg-background text-text overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden ml-64">
                {/* Search Header / Topbar Area (Optional, currently integrated in Dashboard) */}
                {/* <header className="h-16 bg-surface/50 border-b border-white/5 flex items-center px-8"> ... </header> */}

                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-900/20 p-6">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;
