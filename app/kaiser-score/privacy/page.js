import Link from 'next/link'
import styles from './page.module.css'

export const metadata = {
  title: 'Kaiser Score Privacy Policy for Android and iOS | RadYar',
  description: 'How the Kaiser Score apps for Android and iOS handle your data.',
  alternates: { canonical: '/kaiser-score/privacy' },
}

const contact = 'Dr.hamedzia@outlook.de'

export default function KaiserScorePrivacyPage() {
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <Link className={styles.brand} href="/kaiser-score" aria-label="Kaiser Score home">
            <span className={styles.brandMark} aria-hidden="true">K</span>
            <span>KAISER SCORE</span>
          </Link>
          <Link className={styles.backLink} href="/kaiser-score">← Kaiser Score</Link>
        </header>

        <div className={styles.intro}>
          <p className={styles.eyebrow}>RadYar · Android and iOS apps</p>
          <h1>Privacy Policy</h1>
          <p className={styles.lead}>This policy covers the native Kaiser Score apps for Android and iOS (com.radyar.kaiserscore). It does not apply to the RadYar website or web calculator.</p>
          <p className={styles.updated}>Last updated: 30 November 2026</p>
        </div>

        <article className={styles.document} lang="en">
          <section>
            <h2>Data handled by the app</h2>
            <p>You can enter breast MRI features and an optional ADC value to calculate a Kaiser Score and display its published BI-RADS mapping. The app processes these entries on your device. It does not send them to RadYar or store them on a server. The app does not require an account and does not include advertising or analytics services. Language and appearance preferences are saved locally on your device.</p>
          </section>
          <section>
            <h2>External links</h2>
            <p>Scientific reference links open external websites in your browser, where the destination site’s privacy practices apply. The contact link opens your email app; no message is sent unless you choose to send it.</p>
          </section>
          <section>
            <h2>Contact</h2>
            <p>For questions about this policy or the Kaiser Score app, email <a href={`mailto:${contact}`}>{contact}</a>.</p>
          </section>
        </article>

        <article className={styles.document} lang="de">
          <div className={styles.languageHeading}>
            <p className={styles.eyebrow}>Deutsche Fassung</p>
            <h2>Datenschutzerklärung</h2>
            <p className={styles.updated}>Stand: 30. November 2026</p>
          </div>
          <section>
            <h3>Datenverarbeitung in der App</h3>
            <p>Diese Datenschutzerklärung gilt für die nativen Kaiser-Score-Apps für Android und iOS (com.radyar.kaiserscore). Sie gilt nicht für die RadYar-Website oder deren Web-Rechner.</p>
            <p>Sie können Mamma-MRT-Merkmale und optional einen ADC-Wert eingeben, um den Kaiser Score zu berechnen und die publizierte BI-RADS-Zuordnung anzuzeigen. Die App verarbeitet diese Eingaben auf Ihrem Gerät. Sie übermittelt sie nicht an RadYar und speichert sie nicht auf einem Server. Ein Benutzerkonto ist nicht erforderlich. Die App enthält weder Werbung noch Analysedienste. Sprach- und Anzeigeeinstellungen werden lokal auf Ihrem Gerät gespeichert.</p>
          </section>
          <section>
            <h3>Externe Links</h3>
            <p>Links zu wissenschaftlichen Quellen öffnen externe Websites in Ihrem Browser; dort gelten die Datenschutzhinweise der jeweiligen Website. Der Kontaktlink öffnet Ihre E-Mail-App. Eine Nachricht wird nur gesendet, wenn Sie dies selbst veranlassen.</p>
          </section>
          <section>
            <h3>Kontakt</h3>
            <p>Bei Fragen zu dieser Erklärung oder zur Kaiser-Score-App schreiben Sie an <a href={`mailto:${contact}`}>{contact}</a>.</p>
          </section>
        </article>

        <footer className={styles.footer}>
          <span>© {new Date().getFullYear()} RadYar</span>
          <Link href="/kaiser-score">Back to Kaiser Score</Link>
        </footer>
      </div>
    </main>
  )
}
