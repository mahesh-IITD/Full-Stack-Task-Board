import { useContext, useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { NotificationContext } from '../context/NotificationContext';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { authState, authDispatch } = useContext(AuthContext);
  const { state: notifState, dispatch: notifDispatch } = useContext(NotificationContext);
  const navigate = useNavigate();
  const location = useLocation(); 
  
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const user = authState.currentUser;
  if (!user) return null;

  const myNotifications = notifState.notifications.filter(
    n => n.recipient.toLowerCase() === user.name.toLowerCase()
  );

  const unreadCount = myNotifications.filter(n => !n.isRead).length;
  const userInitial = user.name ? user.name.charAt(0).toUpperCase() : '?';

  const handleLogout = () => {
    authDispatch({ type: 'LOGOUT' });
    navigate('/');
  };

  const toggleNotifications = () => setIsNotifOpen(!isNotifOpen);

  const handleMarkAllRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    notifDispatch({ type: 'MARK_ALL_AS_READ', payload: user.name });
  };

  const handleNotificationClick = (id: string) => {
    notifDispatch({ type: 'MARK_AS_READ', payload: id });
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.leftSection}>
        <Link to="/projects" className={styles.logo}>TaskBoard</Link>
        <div className={styles.navLinks}>
          <Link to="/projects" style={{ color: location.pathname === '/projects' ? '#0052cc' : '#42526e' }}>
            Projects
          </Link>
          {location.pathname.startsWith('/board') && (
            <span style={{ color: '#0052cc', fontWeight: 500, fontSize: '14px' }}>
              Active Board
            </span>
          )}
        </div>
      </div>

      <div className={styles.rightSection}>
        
        <div className={styles.bellWrapper}>
          <div className={styles.bellContainer} onClick={toggleNotifications}>
            <svg className={styles.bellIcon} viewBox="0 0 24 24">
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
            </svg>
            {unreadCount > 0 && <span className={styles.badge}>{unreadCount}</span>}
          </div>

          {isNotifOpen && (
            <div className={styles.notificationDropdown}>
              <div className={styles.notificationHeader}>
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <button className={styles.markReadBtn} onClick={handleMarkAllRead}>Mark all read</button>
                )}
              </div>
              {/* Render ONLY Notifications related to perticular user */}
              {myNotifications.length === 0 ? (
                <div style={{ padding: '15px', textAlign: 'center', color: '#5e6c84', fontSize: '13px' }}>No notifications.</div>
              ) : (
                myNotifications.map(notif => (
                  <div key={notif.id} className={`${styles.notificationItem} ${!notif.isRead ? styles.unread : ''}`} onClick={() => handleNotificationClick(notif.id)}>
                    {notif.message}
                    <span className={styles.notificationTime}>{notif.timestamp}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className={styles.userSection}>
          <div className={styles.avatar}>{userInitial}</div>
          <div className={styles.userDetails}>
            <div className={styles.userInfo}>
              <span className={styles.userName}>{user.name}</span>
              <span className={styles.userEmail}>{user.email}</span>
            </div>
            <button onClick={handleLogout} className={styles.logoutBtn}>Log Out</button>
          </div>
        </div>

      </div>
    </nav>
  );
}