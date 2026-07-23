import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';

import { useAuth } from '@/lib/context/useAuth';
import { useMarketplace } from '@/lib/context/useMarketplace';
import { useMarketplaceCapabilities } from '@/hooks/useMarketplaceCapabilities';
import { FOOD_STAFF_ROLES, MANAGER_PLUS_ROLES } from '@/lib/storeConfig';



const adminNavLinkClass = ({ isActive }) =>

  `block rounded-lg px-3 py-2 text-sm font-medium transition ${

    isActive ? 'bg-forest-muted/30 text-cream' : 'text-cream/70 hover:bg-white/10 hover:text-cream'

  }`;



const merchantNavLinkClass = ({ isActive }) =>

  `block rounded-lg px-3 py-2 text-sm font-medium transition ${

    isActive ? 'bg-forest-muted/30 text-cream' : 'text-cream/70 hover:bg-white/10 hover:text-cream'

  }`;



const adminTopTabs = [

  { label: 'Overview', to: '/portal/admin', end: true },

  { label: 'Onboard Merchant', to: '/portal/admin/merchants/new' },

  { label: 'KYC Review', to: '/portal/admin/kyc' },

  { label: 'All Stores', to: '/portal/admin/stores' },

  { label: 'Platform Admins', to: '/portal/admin/admins/new' },

];



const merchantTopTabs = [

  { label: 'Overview', to: '/portal/owner', end: true },

  { label: 'Stores', to: '/portal/owner/stores' },

  { label: 'Catalog', to: '/portal/owner/products' },

  { label: 'Operations', to: '/portal/owner/orders' },

];



function GeepayLogo({ className = 'h-9 w-9' }) {

  return (

    <div

      className={`flex shrink-0 items-center justify-center rounded-xl bg-forest-dark ring-1 ring-white/10 ${className}`}

      aria-hidden="true"

    >

      <svg viewBox="0 0 40 40" className="h-5 w-5" fill="none">

        <circle cx="20" cy="20" r="14" stroke="#e4ebe0" strokeWidth="2" />

        <path

          d="M20 8a12 12 0 0 1 0 24"

          fill="#3d5c50"

          stroke="#e4ebe0"

          strokeWidth="1.5"

        />

        <circle cx="20" cy="20" r="4" fill="#f7f4ef" />

      </svg>

    </div>

  );

}



function PortalTopBar({ user, tabs }) {

  const location = useLocation();

  const initials = (user?.full_name ?? user?.email ?? 'U')

    .split(' ')

    .map((n) => n[0])

    .join('')

    .slice(0, 2)

    .toUpperCase();



  return (

    <header className="sticky top-0 z-10 border-b border-cream-dark bg-white/90 backdrop-blur-sm">

      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 md:px-6">

        <nav className="flex flex-wrap gap-1 rounded-full bg-cream p-1" aria-label="Portal sections">

          {tabs.map((tab) => {

            const isActive = tab.end

              ? location.pathname === tab.to

              : location.pathname.startsWith(tab.to);

            return (

              <NavLink

                key={tab.to}

                to={tab.to}

                end={tab.end}

                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${

                  isActive

                    ? 'bg-forest text-cream shadow-sm'

                    : 'text-forest-muted hover:text-charcoal'

                }`}

              >

                {tab.label}

              </NavLink>

            );

          })}

        </nav>



        <div className="flex items-center gap-3">

          <div className="flex items-center gap-2 rounded-xl border border-cream-dark bg-cream/50 px-2 py-1.5">

            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-xs font-semibold text-cream">

              {initials}

            </div>

            <div className="hidden sm:block">

              <p className="text-xs font-semibold text-charcoal">{user?.full_name ?? 'User'}</p>

              <p className="text-[10px] text-forest-muted">{user?.email}</p>

            </div>

          </div>

        </div>

      </div>

    </header>

  );

}



export function PortalLayout() {

  const { user, logout, isAdmin, isStoreOwner } = useAuth();

  const navigate = useNavigate();

  const { selectedStore, memberRole } = useMarketplace();

  const capabilities = useMarketplaceCapabilities(selectedStore);

  const normalizedRole = memberRole ? String(memberRole).toLowerCase() : null;
  const isKitchenStaffOnly =
    normalizedRole !== null &&
    FOOD_STAFF_ROLES.includes(normalizedRole) &&
    !MANAGER_PLUS_ROLES.includes(normalizedRole);

  const merchantTabs = isKitchenStaffOnly
    ? [{ label: 'Kitchen', to: '/portal/owner/kitchen', end: true }]
    : capabilities.isFood
      ? [...merchantTopTabs, { label: 'Menu', to: '/portal/owner/menu' }, { label: 'Tables', to: '/portal/owner/tables' }, { label: 'Kitchen', to: '/portal/owner/kitchen' }]
      : merchantTopTabs;



  const handleLogout = () => {

    logout();

    navigate('/login');

  };



  if (isAdmin) {

    return (

      <div className="flex min-h-screen bg-cream">

        <aside className="hidden w-16 shrink-0 flex-col border-r border-forest-dark bg-forest md:flex lg:w-56">

          <div className="flex flex-col items-center gap-2 border-b border-white/10 p-4 lg:items-start">

            <GeepayLogo />

            <p className="hidden text-sm font-bold text-cream lg:block">Geepay</p>

            <p className="hidden text-[10px] text-cream/60 lg:block">Admin Portal</p>

          </div>



          <nav className="flex flex-1 flex-col gap-1 p-3">

            <NavLink to="/portal/admin" end className={adminNavLinkClass} title="Dashboard">

              <span className="flex items-center gap-2">

                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h7" />

                </svg>

                <span className="hidden lg:inline">Dashboard</span>

              </span>

            </NavLink>

            <NavLink to="/portal/admin/merchants/new" className={adminNavLinkClass} title="Onboard Merchant">

              <span className="flex items-center gap-2">

                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />

                </svg>

                <span className="hidden lg:inline">Onboard Merchant</span>

              </span>

            </NavLink>

            <NavLink to="/portal/admin/stores" className={adminNavLinkClass} title="All Stores">

              <span className="flex items-center gap-2">

                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />

                </svg>

                <span className="hidden lg:inline">All Stores</span>

              </span>

            </NavLink>

            <NavLink to="/portal/admin/kyc" className={adminNavLinkClass} title="KYC Review">

              <span className="flex items-center gap-2">

                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />

                </svg>

                <span className="hidden lg:inline">KYC Review</span>

              </span>

            </NavLink>

            <NavLink to="/portal/admin/admins/new" className={adminNavLinkClass} title="Platform Admins">

              <span className="flex items-center gap-2">

                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />

                </svg>

                <span className="hidden lg:inline">Platform Admins</span>

              </span>

            </NavLink>

          </nav>



          <div className="border-t border-white/10 p-3">

            <button

              type="button"

              onClick={handleLogout}

              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-cream/70 transition hover:bg-white/10 hover:text-cream"

            >

              <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />

              </svg>

              <span className="hidden lg:inline">Sign out</span>

            </button>

          </div>

        </aside>



        <div className="flex flex-1 flex-col overflow-hidden">

          <div className="flex items-center justify-between border-b border-cream-dark bg-forest px-4 py-3 md:hidden">

            <div className="flex items-center gap-2">

              <GeepayLogo className="h-8 w-8" />

              <p className="text-sm font-bold text-cream">Geepay Admin</p>

            </div>

            <button type="button" onClick={handleLogout} className="text-xs text-cream/70">

              Sign out

            </button>

          </div>



          <PortalTopBar user={user} tabs={adminTopTabs} />



          <main className="flex-1 overflow-y-auto p-4 md:p-6">

            <Outlet />

          </main>

        </div>

      </div>

    );

  }



  return (

    <div className="flex min-h-screen bg-cream">

      <aside className="hidden w-16 shrink-0 flex-col border-r border-forest-dark bg-forest md:flex lg:w-56">

        <div className="flex flex-col items-center gap-2 border-b border-white/10 p-4 lg:items-start">

          <GeepayLogo />

          <p className="hidden text-sm font-bold text-cream lg:block">Geepay</p>

          <p className="hidden text-[10px] text-cream/60 lg:block">Merchant Portal</p>

        </div>



        {isStoreOwner && isKitchenStaffOnly && (

          <nav className="flex flex-1 flex-col gap-1 p-3">

            <NavLink to="/portal/owner/kitchen" end className={merchantNavLinkClass} title="Kitchen">

              <span className="flex items-center gap-2">

                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />

                </svg>

                <span className="hidden lg:inline">Kitchen</span>

              </span>

            </NavLink>

          </nav>

        )}

        {isStoreOwner && !isKitchenStaffOnly && (

          <nav className="flex flex-1 flex-col gap-1 p-3">

            <NavLink to="/portal/owner" end className={merchantNavLinkClass} title="Dashboard">

              <span className="flex items-center gap-2">

                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h7" />

                </svg>

                <span className="hidden lg:inline">Dashboard</span>

              </span>

            </NavLink>

            <NavLink to="/portal/owner/stores" className={merchantNavLinkClass} title="Stores">

              <span className="flex items-center gap-2">

                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />

                </svg>

                <span className="hidden lg:inline">Stores</span>

              </span>

            </NavLink>

            <NavLink to="/portal/owner/products" className={merchantNavLinkClass} title="Catalog">

              <span className="flex items-center gap-2">

                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />

                </svg>

                <span className="hidden lg:inline">Catalog</span>

              </span>

            </NavLink>

            <NavLink to="/portal/owner/orders" className={merchantNavLinkClass} title="Operations">

              <span className="flex items-center gap-2">

                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />

                </svg>

                <span className="hidden lg:inline">Operations</span>

              </span>

            </NavLink>

            {capabilities.isFood && (

              <NavLink to="/portal/owner/menu" className={merchantNavLinkClass} title="Menu">

                <span className="flex items-center gap-2">

                  <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />

                  </svg>

                  <span className="hidden lg:inline">Menu</span>

                </span>

              </NavLink>

            )}

            {capabilities.isFood && (

              <NavLink to="/portal/owner/tables" className={merchantNavLinkClass} title="Tables">

                <span className="flex items-center gap-2">

                  <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M3 14h18M5 4h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" />

                  </svg>

                  <span className="hidden lg:inline">Tables</span>

                </span>

              </NavLink>

            )}

            {capabilities.isFood && (

              <NavLink to="/portal/owner/kitchen" className={merchantNavLinkClass} title="Kitchen">

                <span className="flex items-center gap-2">

                  <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />

                  </svg>

                  <span className="hidden lg:inline">Kitchen</span>

                </span>

              </NavLink>

            )}

            <NavLink to="/portal/owner/businesses/new" className={merchantNavLinkClass} title="Add Business">

              <span className="flex items-center gap-2">

                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />

                </svg>

                <span className="hidden lg:inline">Add Business</span>

              </span>

            </NavLink>

          </nav>

        )}



        <div className="border-t border-white/10 p-3">

          <button

            type="button"

            onClick={handleLogout}

            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-cream/70 transition hover:bg-white/10 hover:text-cream"

          >

            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />

            </svg>

            <span className="hidden lg:inline">Sign out</span>

          </button>

        </div>

      </aside>



      <div className="flex flex-1 flex-col overflow-hidden">

        <div className="flex items-center justify-between border-b border-cream-dark bg-forest px-4 py-3 md:hidden">

          <div className="flex items-center gap-2">

            <GeepayLogo className="h-8 w-8" />

            <p className="text-sm font-bold text-cream">Geepay Merchant</p>

          </div>

          <button type="button" onClick={handleLogout} className="text-xs text-cream/70">

            Sign out

          </button>

        </div>



        {isStoreOwner && <PortalTopBar user={user} tabs={merchantTabs} />}



        <main className="flex-1 overflow-y-auto p-4 md:p-6">

          <Outlet />

        </main>

      </div>

    </div>

  );

}

