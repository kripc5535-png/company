export default function DashboardSkeleton() {
  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '2rem',
      animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '1.5rem',
    },
    statCard: {
      padding: '1.5rem',
      borderRadius: '1rem',
      backgroundColor: '#E5E7EB',
      height: '7rem',
    },
    recentOrdersContainer: {
      backgroundColor: '#E5E7EB',
      borderRadius: '0.75rem',
      padding: '1.5rem',
    },
    recentOrdersTitle: {
      height: '1.5rem',
      width: '25%',
      backgroundColor: '#D1D5DB',
      borderRadius: '0.25rem',
      marginBottom: '1rem',
    },
    recentOrdersItem: {
      height: '2rem',
      backgroundColor: '#D1D5DB',
      borderRadius: '0.25rem',
    },
    recentOrdersList: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '1rem',
    },
  };

  // Keyframes for pulse animation (since inline styles don't support @keyframes directly)
  // This would typically be in a global CSS file or a styled-component library
  // For now, we'll just apply the static styles.

  return (
    <div style={styles.container}>
      {/* Stats Cards Skeleton */}
      <div style={styles.statsGrid}>
        {[...Array(4)].map((_, idx) => (
          <div key={idx} style={styles.statCard}></div>
        ))}
      </div>

      {/* Recent Orders Skeleton */}
      <div style={styles.recentOrdersContainer}>
        <div style={styles.recentOrdersTitle}></div>
        <div style={styles.recentOrdersList}>
          {[...Array(5)].map((_, idx) => (
            <div key={idx} style={styles.recentOrdersItem}></div>
          ))}
        </div>
      </div>
    </div>
  );
}