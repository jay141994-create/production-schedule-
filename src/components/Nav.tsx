import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Entry Form', end: true },
  { to: '/schedule', label: 'Production Schedule' },
  { to: '/weekly', label: 'Weekly Schedule' },
  { to: '/daily', label: 'Daily Production Entry' },
];

export default function Nav() {
  return (
    <nav className="border-b border-gray-200 bg-white px-4">
      <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto">
        <span className="mr-4 shrink-0 py-3 text-lg font-semibold text-gray-900">Matrex Production</span>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `shrink-0 whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium ${
                isActive
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
