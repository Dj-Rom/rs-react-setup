import { createFileRoute } from '@tanstack/react-router';
import styles from '../styles/about.module.css';
export const Route = createFileRoute('/about')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <main className={styles.page}>
      <article className={styles.card}>
        <h2 className={styles.title}>About</h2>
        <p className={styles.subtitle}>Character Catalog, built with the Rick and Morty API</p>

        <section className={styles.section}>
          <h3>Author</h3>
          <p>Aleh Kapusta</p>
          <p>Based in Poznań, Poland.</p>
          <p>Stack: TypeScript, React, TanStack Router, CSS Modules, REST APIs.</p>
          <div className={styles.links}>
            <a
              className={styles.link}
              href="https://github.com/Dj-Rom"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
            <a
              className={styles.link}
              href="https://www.linkedin.com/in/aleh-kapusta/"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
            </a>
          </div>
        </section>

        <section className={styles.section}>
          <h3>Course</h3>
          <p>RS School is a free community-driven education program.</p>
          <div className={styles.links}>
            <a
              className={styles.link}
              href="https://rs.school/courses/reactjs"
              target="_blank"
              rel="noreferrer"
            >
              RS School React course
            </a>
          </div>
        </section>
      </article>
    </main>
  );
}
