import styles from './Header.module.css';
import { KeyRound } from 'lucide-react';
import { GitHubIcon } from '../../../assets/GithubIcon';

/**
 * Alkalmazás fejléc komponens az RSA szimulátor címével és GitHub hivatkozásával.
 */
export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <span className={styles.logo} aria-hidden="true">
          <KeyRound size={18} />
        </span>
        <span className={styles.title}>RSA Encryption &amp; Key Cracking Simulator</span>
      </div>

      <nav className={styles.links} aria-label="Primary">
        <a
          href="https://github.com/mszinetar/rsa-crypto-simulator"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub repository"
        >
          <GitHubIcon />
        </a>
      </nav>
    </header>
  );
}