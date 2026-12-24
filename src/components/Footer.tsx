import React from 'react'
import { SITE_TITLE, SITE_DESCRIPTION, FOOTER_LINKS } from '../consts'
import { Link } from './ui/link'
import styles from './Footer.module.css'

export function Footer() {
  const currentYear = Temporal.Now.plainDateISO().year
  return (
    <footer className={styles.base}>
      <div className={styles.container}>
        <div className={styles.brandSection}>
          <span className={styles.brandTitle}>{SITE_TITLE}</span>
          <p className={styles.brandDescription}>{SITE_DESCRIPTION}</p>
          <p className={styles.copyright}>
            &copy;
            {currentYear}
            {' '}
            All Rights Reserved.
          </p>
        </div>

        <div className={styles.navSection}>
          <h3 className={styles.navTitle}>Navigation</h3>
          {FOOTER_LINKS.general.map(link => (
            <Link key={link.href} href={link.href} variant="default">
              {link.text}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  )
}
