export default function GlowCard({ as: Tag = 'section', className = '', children, ...props }) {
  function handleMouseMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--glow-x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--glow-y', `${event.clientY - rect.top}px`);
    event.currentTarget.style.setProperty('--glow-opacity', '1');
  }

  function handleMouseLeave(event) {
    event.currentTarget.style.setProperty('--glow-opacity', '0');
  }

  return (
    <Tag
      className={`glow-card ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      {children}
    </Tag>
  );
}
