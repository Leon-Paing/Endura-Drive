import P from 'prop-types'
import { Link } from 'react-router-dom'
import { FiArrowUpRight } from 'react-icons/fi'
export function Action({ to, href, children, className = '', ...props }) {
  const Tag = to ? Link : href ? 'a' : 'button'
  return (
    <Tag to={to} href={href} className={'action ' + className} {...props}>
      {children}
      <FiArrowUpRight />
    </Tag>
  )
}
export function Heading({ label, children, action }) {
  return (
    <div className="heading">
      <div>
        <small>{label}</small>
        <h2>{children}</h2>
      </div>
      {action}
    </div>
  )
}
export function Field({ label, options, ...props }) {
  return (
    <label>
      {label}
      {options ? (
        <select {...props}>
          <option value="">All</option>
          {options.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      ) : (
        <input {...props} />
      )}
    </label>
  )
}
export function Specs({ rows }) {
  return (
    <dl>
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
Action.propTypes = {
  to: P.string,
  href: P.string,
  children: P.node,
  className: P.string,
}
Heading.propTypes = { label: P.string, children: P.node, action: P.node }
Field.propTypes = { label: P.string, options: P.array }
Specs.propTypes = { rows: P.arrayOf(P.array).isRequired }
