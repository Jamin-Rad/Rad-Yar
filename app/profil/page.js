'use client'

import { useEffect, useMemo, useState } from 'react'
import { useClerk, useUser } from '@clerk/nextjs'
import Link from 'next/link'
import Image from 'next/image'
import Navbar from '@/components/Navbar'
import { useLanguage } from '@/providers/LanguageProvider'
import { resetLeitnerState, filterLeitnerState, isDue, loadLeitnerState } from '@/utils/leitnerStorage'
import { syncLocalProgressToServer, activateUserCache } from '@/utils/syncProgressToServer'
import { persistProgressWrite } from '@/utils/progressSync'
import { loadReadState, projectReadState, resetReadProgress } from '@/utils/readProgressStore'
import { loadSettings, saveSettings } from '@/utils/settingsStorage'
import { CURRICULUM, getFachTitle, getKapitelTitle, getThemaTitle } from '@/data/curriculum'
import mcqTopicIndex from '@/data/mcqTopicIndex.json'
import flashcardIds from '@/data/flashcardIds.json'
import { getActivitySummary } from '@/utils/activityStorage'
import { scoresByStudyTopic } from '@/lib/studyProgressScores.mjs'
import {
  PROMO_MONTHS,
  RENEWAL_MONTHS,
  getLearningAccess,
  getProAccess,
  getProRequestKind,
  getSubscription,
} from '@/utils/subscription'
import styles from './page.module.css'

const ADMIN_EMAIL = 'dr.benjaminzia@gmail.com'
const EMPTY_EXAM_SUMMARY = Object.freeze({ totalExams: 0, scoredExams: 0, averagePercentage: 0, bestPercentage: 0, totalScore: 0, totalMaxScore: 0, weightedPercentage: 0, feedbackPending: 0 })

const localDateKey = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const T = {
  de: {
    loadingProgress: "Lernfortschritt wird geladen…",
    syncLoading: "Fortschritt wird synchronisiert…",
    syncSuccess: "Lernfortschritt synchronisiert",
    syncError: "Synchronisierung fehlgeschlagen. Lokale Daten werden angezeigt.",
    syncOffline: "Offline · lokale Daten werden angezeigt",
    retry: "Erneut versuchen",
    examDeduction: 'Punktabzug',
    overview: 'Übersicht', settings: 'Einstellungen', contact: 'Kontakt', profileLabel: 'Dein Profil',
    exams: 'Prüfungsarchiv', examArchiveTitle: 'Deine Prüfungen', examArchiveSub: 'Alle Prüfungen, Ergebnisse und offenen Feedbacks an einem Ort.',
    examTotal: 'Teilnahmen', examAverage: 'Durchschnitt', examBest: 'Bestes Ergebnis', examPoints: 'Gesamtpunkte', examScore: 'Punkte',
    examFeedbackDone: 'Feedback abgegeben', examFeedbackPending: 'Feedback noch offen', examOpen: 'Ergebnis öffnen', examContinueFeedback: 'Feedback abschließen',
    examEmpty: 'Noch keine Prüfung im Archiv', examEmptyHint: 'Prüfungen, die du als angemeldetes Mitglied absolvierst, erscheinen automatisch hier.', examLoading: 'Prüfungsarchiv wird geladen…', examUnavailable: 'Das Prüfungsarchiv konnte nicht geladen werden.', examBy: 'Leitung', examResultHidden: 'Ergebnis wird nicht angezeigt',
    account: 'Konto', signOut: 'Abmelden', memberSince: 'Mitglied seit',
    greetMorning: 'Guten Morgen', greetDay: 'Hallo', greetEvening: 'Guten Abend',
    dashboardEyebrow: 'Dein Lernfortschritt',
    dashboardTitle: 'Heute zählt der nächste sinnvolle Schritt.',
    dashboardSub: 'Sieh auf einen Blick, wo du stehst und womit du am besten weitermachst.',
    continueLearning: 'Weiterlernen', browseTopics: 'Themen entdecken', reviewCards: 'Karten wiederholen',
    overallProgress: 'Gesamtfortschritt', lessonsRead: 'Lektionen gelesen',
    mcqAccuracy: 'MCQ-Genauigkeit', cardsMastered: 'Karten beherrscht', dueToday: 'heute fällig',
    learningAreas: 'Fortschritt nach Fachgebiet',
    learningAreasSub: 'Fachgebiet öffnen, um Fortschritt und nächste Schritte nach Hauptthema zu sehen.',
    recentTopics: 'Zuletzt gelernte Lektionen',
    recentTopicsEmpty: 'Noch keine Lektion abgeschlossen. Starte mit deinem ersten Thema.',
    activity: 'Aktivität der letzten 14 Tage', activitySub: 'Aktive Lernzeit pro Tag und Lernbereich',
    profileSection: 'Profil bearbeiten', nickname: 'Spitzname', specialty: 'Fachrichtung',
    level: 'Ausbildungsstufe', select: '– Bitte wählen –', save: 'Speichern',
    saving: 'Wird gespeichert…', saved: 'Gespeichert',
    appSettings: 'Lerneinstellungen', longBoxesLabel: 'Langzeit-Boxen (3 / 6 / 12 Monate)',
    longBoxesHint: 'Zeigt zusätzliche Leitner-Boxen für langfristige Wiederholungen.',
    accountSettings: 'Konto und Sicherheit',
    accountSettingsHint: 'E-Mail-Adresse, Passwort, Profilbild und Sicherheitsoptionen verwalten.',
    manageAccount: 'Konto verwalten', contactTitle: 'Kontakt',
    contactSub: 'Melde ein Problem, stelle eine Frage oder schicke uns eine Idee. Deine Nachricht wird direkt per E-Mail an RadYar gesendet.',
    problemType: 'Anliegen',
    problemTypes: ['Technisches Problem', 'Fehler im Lerninhalt', 'Problem mit meinem Konto', 'Abonnement aktivieren', 'Idee oder Verbesserung', 'Sonstiges'],
    subject: 'Betreff', message: 'Nachricht', subjectPlaceholder: 'Kurze Zusammenfassung',
    messagePlaceholder: 'Was ist passiert? Auf welcher Seite? Was hast du erwartet?',
    send: 'Nachricht senden', sending: 'Wird gesendet…',
    sent: 'Danke. Deine Nachricht wurde gesendet.',
    sendError: 'Die Nachricht konnte nicht gesendet werden. Bitte versuche es später erneut.',
    dangerZone: 'Fortschritt zurücksetzen', dangerHint: 'Diese Aktionen können nicht rückgängig gemacht werden.',
    resetFlashcards: 'Flashcard-Fortschritt löschen', resetLearning: 'Gelesene Lektionen löschen',
    resetFlashcardsAsk: 'Wirklich den gesamten Flashcard-Fortschritt löschen?',
    resetLearningAsk: 'Wirklich alle als gelesen markierten Lektionen zurücksetzen?',
    resetDone: 'Fortschritt wurde gelöscht.', notLoggedTitle: 'Bitte anmelden',
    notLoggedSub: 'Um dein Profil zu sehen, melde dich an.', signIn: 'Jetzt anmelden',
    available: 'verfügbar', completed: 'abgeschlossen',
    streak: 'Tage in Folge', activeTime: 'Aktive Lernzeit', visitedDays: 'Besuchstage',
    chapterProgress: 'Fortschritt nach Hauptthema', learnedLessons: 'Zuletzt gelernte Lektionen',
    unreadLessons: 'Verfügbar, noch nicht gelernt', openLesson: 'Lernen',
    dailyGoal: 'Tägliches MCQ-Ziel', dailyGoalHint: 'Wie viele MCQs möchtest du pro Tag bearbeiten?',
    todayDone: 'Heute geschafft', goalReached: 'Tagesziel erreicht', startGoal: 'MCQs starten',
    wrongQuestions: 'Falsche MCQs wiederholen', wrongQuestionsHint: 'Diese Fragen wurden zuletzt falsch beantwortet.',
    repeatWrong: 'Fehler lernen', unlearnedMcq: 'Noch nicht geübte MCQ-Themen', practiceNow: 'Jetzt üben',
    flashReport: 'Flashcard-Bericht', flashSeen: 'begonnen', flashWrong: 'nicht gewusst',
    flashDue: 'heute fällig', toFlashcards: 'Zur Flashcard-Seite',
    flashThirtyDays: '30 Tage erreicht', flashThirtyDaysHint: 'Karten ab der 30-Tage-Stufe',
    lessonsActivity: 'Lernseiten', practiceActivity: 'MCQs', flashActivity: 'Flashcards',
    totalActivity: 'Lernzeit', activityTrackingHint: 'Gezählt wird nur aktive Zeit auf Lernseiten, MCQs/Fallprüfung und Flashcards. Profil, Startseite und sonstige Seiten zählen hier nicht mit.',
    readAvailable: 'verfügbare Themen gelesen', flashProgress: 'Flashcards auf 30-Tage-Stufe',
    mcqCorrect: 'MCQs richtig', noMcqYet: 'noch keine MCQs', nextStep: 'Nächster Schritt',
    openArea: 'Details anzeigen', closeArea: 'Details schließen',
    recommendations: 'Dein Lernplan für heute', learnMcq: 'MCQs üben', learnFlash: 'Flashcards lernen',
    todayPlanSub: 'Drei konkrete Schritte, passend zu deinem aktuellen Lernstand.',
    nextLesson: 'Nächste Lektion', dueReview: 'Fällige Wiederholung', focusTraining: 'Schwachstellen trainieren',
    noWeakness: 'Noch keine Schwachstelle erkannt', noWeaknessHint: 'Bearbeite einige MCQs, damit RadYar dir gezielter helfen kann.',
    weakAreas: 'Fokusgebiete', weakAreasSub: 'Fachgebiete mit dem größten Verbesserungspotenzial.',
    learningBalance: 'Lernprofil', lastSixWeeks: 'Aktivität der letzten 6 Wochen',
    clerkData: 'Anmeldedaten', clerkDataHint: 'E-Mail-Adresse, Anmeldeart und letzte Anmeldung.',
    primaryEmail: 'Primäre E-Mail', username: 'Benutzername', loginOrigin: 'Anmeldung über',
    lastSignIn: 'Letzte Anmeldung', noValue: 'Nicht angegeben',
    subscriptionTitle: 'Pro-Zugang', subscriptionActiveUntil: 'Aktiv bis', subscriptionTrialUntil: 'Kostenlose Pro-Testphase bis',
    subscriptionInactive: 'Zurzeit kein Pro-Zugang',
    subscriptionPromoBanner: `Neue Mitglieder können ${PROMO_MONTHS} Monate Pro kostenlos anfragen.`,
    subscriptionRenewalBanner: `Nach Ablauf kannst du jeweils ${RENEWAL_MONTHS} Monate kostenlos verlängern.`,
    subscriptionManualHint: 'Anfragen werden gespeichert, per E-Mail an den Administrator gesendet und anschließend manuell freigeschaltet.',
    subscriptionActivateCta: `${PROMO_MONTHS} Monate Pro anfragen`, subscriptionRenewCta: `${RENEWAL_MONTHS} Monate verlängern`, subscriptionPromoBadge: 'Kostenlos',
    subscriptionPending: 'Deine Anfrage wartet auf Freigabe.', subscriptionRequestSent: 'Anfrage gesendet. Der Administrator wurde benachrichtigt.',
    subscriptionRequestSaved: 'Anfrage gespeichert. Die E-Mail-Benachrichtigung konnte gerade nicht versendet werden.', subscriptionRequestError: 'Die Anfrage konnte nicht gesendet werden.', requestSending: 'Wird gesendet…',
  },
  en: {
    loadingProgress: "Loading learning progress…",
    syncLoading: "Syncing learning progress…",
    syncSuccess: "Learning progress synced",
    syncError: "Sync failed. Showing local data.",
    syncOffline: "Offline · showing local data",
    retry: "Try again",
    examDeduction: 'Deduction',
    overview: 'Overview', settings: 'Settings', contact: 'Contact', profileLabel: 'Your profile',
    exams: 'Exam archive', examArchiveTitle: 'Your exams', examArchiveSub: 'All exams, results, and pending feedback in one place.',
    examTotal: 'Attempts', examAverage: 'Average', examBest: 'Best result', examPoints: 'Total points', examScore: 'Score',
    examFeedbackDone: 'Feedback submitted', examFeedbackPending: 'Feedback pending', examOpen: 'Open result', examContinueFeedback: 'Complete feedback',
    examEmpty: 'No exams in your archive yet', examEmptyHint: 'Exams you take while signed in will appear here automatically.', examLoading: 'Loading exam archive…', examUnavailable: 'The exam archive could not be loaded.', examBy: 'Organizer', examResultHidden: 'Result is not displayed',
    account: 'Account', signOut: 'Sign out', memberSince: 'Member since',
    greetMorning: 'Good morning', greetDay: 'Hello', greetEvening: 'Good evening',
    dashboardEyebrow: 'Your learning progress',
    dashboardTitle: 'Today is about the next useful step.',
    dashboardSub: 'See where you stand and what to focus on next.',
    continueLearning: 'Continue learning', browseTopics: 'Browse topics', reviewCards: 'Review cards',
    overallProgress: 'Overall progress', lessonsRead: 'Lessons read',
    mcqAccuracy: 'MCQ accuracy', cardsMastered: 'Cards mastered', dueToday: 'due today',
    learningAreas: 'Progress by specialty',
    learningAreasSub: 'Open a specialty to see progress and next steps by main topic.',
    recentTopics: 'Recently learned lessons', recentTopicsEmpty: 'No lesson completed yet. Start with your first topic.',
    activity: 'Activity over the last 14 days', activitySub: 'Active learning time per day and learning area',
    profileSection: 'Edit profile', nickname: 'Nickname', specialty: 'Specialty',
    level: 'Training level', select: '– Please select –', save: 'Save',
    saving: 'Saving…', saved: 'Saved', appSettings: 'Learning settings',
    longBoxesLabel: 'Long-term boxes (3 / 6 / 12 months)',
    longBoxesHint: 'Show additional Leitner boxes for long-term review.',
    accountSettings: 'Account and security',
    accountSettingsHint: 'Manage email, password, profile image and security options.',
    manageAccount: 'Manage account', contactTitle: 'Contact',
    contactSub: 'Report a problem, ask a question or send us an idea. Your message is sent directly to RadYar by email.',
    problemType: 'Request type',
    problemTypes: ['Technical problem', 'Learning content error', 'Account problem', 'Activate subscription', 'Idea or improvement', 'Other'],
    subject: 'Subject', message: 'Message', subjectPlaceholder: 'Short summary',
    messagePlaceholder: 'What happened? On which page? What did you expect?',
    send: 'Send message', sending: 'Sending…', sent: 'Thank you. Your message has been sent.',
    sendError: 'The message could not be sent. Please try again later.',
    dangerZone: 'Reset progress', dangerHint: 'These actions cannot be undone.',
    resetFlashcards: 'Delete flashcard progress', resetLearning: 'Delete read lessons',
    resetFlashcardsAsk: 'Delete all flashcard progress?', resetLearningAsk: 'Reset all lessons marked as read?',
    resetDone: 'Progress has been deleted.', notLoggedTitle: 'Please sign in',
    notLoggedSub: 'Sign in to view your profile.', signIn: 'Sign in now',
    available: 'available', completed: 'completed',
    streak: 'Day streak', activeTime: 'Active learning time', visitedDays: 'Visit days',
    chapterProgress: 'Progress by main topic', learnedLessons: 'Recently learned lessons',
    unreadLessons: 'Available, not learned yet', openLesson: 'Learn',
    dailyGoal: 'Daily MCQ goal', dailyGoalHint: 'How many MCQs do you want to complete each day?',
    todayDone: 'Completed today', goalReached: 'Daily goal reached', startGoal: 'Start MCQs',
    wrongQuestions: 'Review wrong MCQs', wrongQuestionsHint: 'These questions were answered incorrectly most recently.',
    repeatWrong: 'Review errors', unlearnedMcq: 'MCQ topics not practised yet', practiceNow: 'Practice now',
    flashReport: 'Flashcard report', flashSeen: 'started', flashWrong: 'missed',
    flashDue: 'due today', toFlashcards: 'Go to flashcards',
    flashThirtyDays: '30 days reached', flashThirtyDaysHint: 'Cards at or beyond the 30-day stage',
    lessonsActivity: 'Learning pages', practiceActivity: 'MCQs', flashActivity: 'Flashcards',
    totalActivity: 'Learning time', activityTrackingHint: 'Only active time on learning pages, MCQs/case exams and flashcards is counted here. Profile, home and other pages are excluded.',
    readAvailable: 'available topics read', flashProgress: 'flashcards at 30-day stage',
    mcqCorrect: 'MCQs correct', noMcqYet: 'no MCQs yet', nextStep: 'Next step',
    openArea: 'Show details', closeArea: 'Hide details',
    recommendations: 'Your learning plan for today', learnMcq: 'Practice MCQs', learnFlash: 'Study flashcards',
    todayPlanSub: 'Three concrete steps matched to your current learning progress.',
    nextLesson: 'Next lesson', dueReview: 'Due review', focusTraining: 'Train weak areas',
    noWeakness: 'No weak area identified yet', noWeaknessHint: 'Complete a few MCQs so RadYar can guide you more precisely.',
    weakAreas: 'Focus areas', weakAreasSub: 'Specialties with the greatest room for improvement.',
    learningBalance: 'Learning profile', lastSixWeeks: 'Activity over the last 6 weeks',
    clerkData: 'Sign-in details', clerkDataHint: 'Email address, sign-in method and latest sign-in.',
    primaryEmail: 'Primary email', username: 'Username', loginOrigin: 'Signed in with',
    lastSignIn: 'Last sign-in', noValue: 'Not provided',
    subscriptionTitle: 'Pro access', subscriptionActiveUntil: 'Active until', subscriptionTrialUntil: 'Free Pro trial until',
    subscriptionInactive: 'No active Pro access',
    subscriptionPromoBanner: `New members can request ${PROMO_MONTHS} months of Pro for free.`,
    subscriptionRenewalBanner: `After expiry, you can request a free ${RENEWAL_MONTHS}-month extension.`,
    subscriptionManualHint: 'Requests are saved, emailed to the administrator and then approved manually.',
    subscriptionActivateCta: `Request ${PROMO_MONTHS} months Pro`, subscriptionRenewCta: `Extend for ${RENEWAL_MONTHS} months`, subscriptionPromoBadge: 'Free',
    subscriptionPending: 'Your request is awaiting approval.', subscriptionRequestSent: 'Request sent. The administrator has been notified.',
    subscriptionRequestSaved: 'Request saved. The email notification could not be sent right now.', subscriptionRequestError: 'The request could not be sent.', requestSending: 'Sending…',
  },
  fa: {
    loadingProgress: "در حال بارگذاری پیشرفت یادگیری…",
    syncLoading: "در حال همگام‌سازی پیشرفت…",
    syncSuccess: "پیشرفت یادگیری همگام شد",
    syncError: "همگام‌سازی ناموفق بود؛ اطلاعات محلی نمایش داده می‌شود.",
    syncOffline: "آفلاین؛ اطلاعات محلی نمایش داده می‌شود",
    retry: "تلاش دوباره",
    examDeduction: 'کسر نمره',
    overview: 'نمای کلی', settings: 'تنظیمات', contact: 'تماس', profileLabel: 'پروفایل شما',
    exams: 'آرشیو آزمون‌ها', examArchiveTitle: 'آزمون‌های شما', examArchiveSub: 'همه آزمون‌ها، نتیجه‌ها و نظرسنجی‌های ناتمام در یک‌جا.',
    examTotal: 'تعداد آزمون', examAverage: 'میانگین', examBest: 'بهترین نتیجه', examPoints: 'مجموع امتیاز', examScore: 'نمره',
    examFeedbackDone: 'نظرسنجی تکمیل شده', examFeedbackPending: 'نظرسنجی ناتمام', examOpen: 'مشاهده نتیجه', examContinueFeedback: 'تکمیل نظرسنجی',
    examEmpty: 'هنوز آزمونی در آرشیو ندارید', examEmptyHint: 'آزمون‌هایی که هنگام ورود به حساب انجام دهید، خودکار اینجا نمایش داده می‌شوند.', examLoading: 'در حال بارگذاری آرشیو آزمون‌ها…', examUnavailable: 'آرشیو آزمون‌ها بارگذاری نشد.', examBy: 'برگزارکننده', examResultHidden: 'نمایش نتیجه غیرفعال است',
    account: 'حساب کاربری', signOut: 'خروج', memberSince: 'عضو از',
    greetMorning: 'صبح بخیر', greetDay: 'سلام', greetEvening: 'عصر بخیر',
    dashboardEyebrow: 'پیشرفت یادگیری شما', dashboardTitle: 'امروز، قدم مفید بعدی مهم است.',
    dashboardSub: 'ببینید کجا هستید و بهتر است روی چه چیزی تمرکز کنید.',
    continueLearning: 'ادامه یادگیری', browseTopics: 'مشاهده موضوعات', reviewCards: 'مرور کارت‌ها',
    overallProgress: 'پیشرفت کلی', lessonsRead: 'درس خوانده‌شده', mcqAccuracy: 'دقت آزمون',
    cardsMastered: 'کارت مسلط‌شده', dueToday: 'مقرر امروز', learningAreas: 'پیشرفت بر اساس تخصص',
    learningAreasSub: 'برای مشاهده پیشرفت و گام بعدی در هر موضوع اصلی، تخصص را باز کنید.',
    recentTopics: 'آخرین درس‌های آموخته‌شده', recentTopicsEmpty: 'هنوز درسی تکمیل نشده است.',
    activity: 'فعالیت ۱۴ روز گذشته', activitySub: 'زمان فعال روزانه در هر بخش آموزشی',
    profileSection: 'ویرایش پروفایل', nickname: 'نام مستعار', specialty: 'تخصص',
    level: 'مرحله آموزشی', select: '– انتخاب کنید –', save: 'ذخیره', saving: 'در حال ذخیره…',
    saved: 'ذخیره شد', appSettings: 'تنظیمات یادگیری',
    longBoxesLabel: 'جعبه‌های بلندمدت (۳ / ۶ / ۱۲ ماه)',
    longBoxesHint: 'جعبه‌های اضافی لایتنر برای مرور بلندمدت را نمایش می‌دهد.',
    accountSettings: 'حساب و امنیت',
    accountSettingsHint: 'ایمیل، رمز عبور، تصویر پروفایل و امنیت را مدیریت کنید.',
    manageAccount: 'مدیریت حساب', contactTitle: 'تماس',
    contactSub: 'مشکل، سؤال یا پیشنهاد خود را ارسال کنید. پیام مستقیماً با ایمیل ارسال می‌شود.',
    problemType: 'نوع پیام',
    problemTypes: ['مشکل فنی', 'خطا در محتوای آموزشی', 'مشکل حساب', 'فعال‌سازی اشتراک', 'ایده یا پیشنهاد', 'سایر'],
    subject: 'عنوان', message: 'پیام', subjectPlaceholder: 'خلاصه کوتاه',
    messagePlaceholder: 'چه اتفاقی افتاد؟ در کدام صفحه؟ چه انتظاری داشتید؟',
    send: 'ارسال پیام', sending: 'در حال ارسال…', sent: 'متشکریم. پیام شما ارسال شد.',
    sendError: 'پیام ارسال نشد. لطفاً بعداً دوباره تلاش کنید.',
    dangerZone: 'بازنشانی پیشرفت', dangerHint: 'این اقدامات قابل بازگشت نیستند.',
    resetFlashcards: 'حذف پیشرفت فلش‌کارت', resetLearning: 'حذف درس‌های خوانده‌شده',
    resetFlashcardsAsk: 'تمام پیشرفت فلش‌کارت حذف شود؟',
    resetLearningAsk: 'همه درس‌های خوانده‌شده بازنشانی شوند؟',
    resetDone: 'پیشرفت حذف شد.', notLoggedTitle: 'لطفاً وارد شوید',
    notLoggedSub: 'برای مشاهده پروفایل وارد شوید.', signIn: 'ورود',
    available: 'موجود', completed: 'تکمیل‌شده',
    streak: 'روز متوالی', activeTime: 'زمان فعال یادگیری', visitedDays: 'روزهای بازدید',
    chapterProgress: 'پیشرفت موضوعات اصلی', learnedLessons: 'آخرین درس‌های آموخته‌شده',
    unreadLessons: 'موجود و هنوز مطالعه‌نشده', openLesson: 'مطالعه',
    dailyGoal: 'هدف روزانه MCQ', dailyGoalHint: 'روزانه چند MCQ می‌خواهید پاسخ دهید؟',
    todayDone: 'انجام‌شده امروز', goalReached: 'هدف روزانه تکمیل شد', startGoal: 'شروع MCQ',
    wrongQuestions: 'مرور MCQهای اشتباه', wrongQuestionsHint: 'این سؤال‌ها آخرین بار اشتباه پاسخ داده شدند.',
    repeatWrong: 'مرور اشتباه‌ها', unlearnedMcq: 'موضوعات MCQ تمرین‌نشده', practiceNow: 'تمرین',
    flashReport: 'گزارش فلش‌کارت', flashSeen: 'شروع‌شده', flashWrong: 'بلد نبود',
    flashDue: 'مقرر امروز', toFlashcards: 'رفتن به فلش‌کارت‌ها',
    flashThirtyDays: 'رسیدن به ۳۰ روز', flashThirtyDaysHint: 'کارت‌های مرحله ۳۰ روز یا بالاتر',
    lessonsActivity: 'صفحات آموزشی', practiceActivity: 'MCQ', flashActivity: 'Flashcards',
    totalActivity: 'زمان یادگیری', activityTrackingHint: 'فقط زمان فعال در صفحات آموزشی، MCQ/آزمون و فلش‌کارت‌ها محاسبه می‌شود.',
    readAvailable: 'موضوع موجود مطالعه‌شده', flashProgress: 'فلش‌کارت در مرحله ۳۰ روز',
    mcqCorrect: 'پاسخ صحیح MCQ', noMcqYet: 'هنوز MCQ ندارد', nextStep: 'گام بعدی',
    openArea: 'نمایش جزئیات', closeArea: 'بستن جزئیات',
    recommendations: 'برنامه یادگیری امروز شما', learnMcq: 'تمرین MCQ', learnFlash: 'مطالعه فلش‌کارت',
    todayPlanSub: 'سه گام مشخص و متناسب با وضعیت فعلی یادگیری شما.',
    nextLesson: 'درس بعدی', dueReview: 'مرورهای سررسیدشده', focusTraining: 'تمرین نقاط ضعف',
    noWeakness: 'هنوز نقطه ضعفی شناسایی نشده است', noWeaknessHint: 'چند MCQ پاسخ دهید تا RadYar بتواند دقیق‌تر راهنمایی کند.',
    weakAreas: 'حوزه‌های تمرکز', weakAreasSub: 'تخصص‌هایی با بیشترین ظرفیت بهبود.',
    learningBalance: 'پروفایل یادگیری', lastSixWeeks: 'فعالیت ۶ هفته گذشته',
    clerkData: 'اطلاعات ورود', clerkDataHint: 'ایمیل، روش ورود و آخرین ورود.',
    primaryEmail: 'ایمیل اصلی', username: 'نام کاربری', loginOrigin: 'ورود از طریق',
    lastSignIn: 'آخرین ورود', noValue: 'ثبت نشده',
    subscriptionTitle: 'دسترسی Pro', subscriptionActiveUntil: 'فعال تا', subscriptionTrialUntil: 'دوره آزمایشی رایگان Pro تا',
    subscriptionInactive: 'در حال حاضر دسترسی Pro ندارید',
    subscriptionPromoBanner: `اعضای جدید می‌توانند ${PROMO_MONTHS} ماه دسترسی Pro رایگان درخواست کنند.`,
    subscriptionRenewalBanner: `پس از پایان دسترسی، می‌توانید هر بار ${RENEWAL_MONTHS} ماه تمدید رایگان درخواست کنید.`,
    subscriptionManualHint: 'درخواست ثبت می‌شود، برای مدیر ایمیل می‌رود و سپس به‌صورت دستی تأیید می‌شود.',
    subscriptionActivateCta: `درخواست ${PROMO_MONTHS} ماه Pro`, subscriptionRenewCta: `تمدید رایگان ${RENEWAL_MONTHS} ماهه`, subscriptionPromoBadge: 'رایگان',
    subscriptionPending: 'درخواست شما منتظر تأیید است.', subscriptionRequestSent: 'درخواست ارسال شد و به مدیر اطلاع داده شد.',
    subscriptionRequestSaved: 'درخواست ثبت شد، اما اعلان ایمیلی فعلاً ارسال نشد.', subscriptionRequestError: 'ارسال درخواست ممکن نبود.', requestSending: 'در حال ارسال…',
  },
}

const FACH_OPTS = {
  de: ['Radiologie', 'Allgemeinmedizin', 'Chirurgie', 'Innere Medizin', 'Neurologie', 'Pädiatrie', 'Andere'],
  en: ['Radiology', 'General Medicine', 'Surgery', 'Internal Medicine', 'Neurology', 'Paediatrics', 'Other'],
  fa: ['رادیولوژی', 'پزشکی عمومی', 'جراحی', 'داخلی', 'نورولوژی', 'اطفال', 'سایر'],
}
const STUFE_OPTS = {
  de: ['Medizinstudent/in', 'PJ', 'Assistenzarzt/-ärztin', 'Facharzt/-ärztin', 'Oberarzt/-ärztin', 'Andere'],
  en: ['Medical student', 'Final year (PJ)', 'Resident', 'Specialist', 'Senior physician', 'Other'],
  fa: ['دانشجوی پزشکی', 'کارآموز (PJ)', 'دستیار', 'متخصص', 'فوق تخصص', 'سایر'],
}

function ProfileIcon({ name, size = 20 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  const paths = {
    overview: <><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/></>,
    contact: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
    exam: <><path d="M8 3h8M9 3v3h6V3"/><rect x="5" y="5" width="14" height="16" rx="2"/><path d="m8 12 2 2 4-4M8 17h8"/></>,
    signout: <><path d="M10 5H5v14h5M14 8l4 4-4 4M8 12h10"/></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5Z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5Z"/></>,
    target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
    cards: <><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h3"/></>,
    trend: <><path d="M4 18 10 12l4 3 6-8"/><path d="M16 7h4v4"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  }
  return <svg {...common}>{paths[name] || paths.overview}</svg>
}

function getGreeting(lang) {
  const hour = new Date().getHours()
  const key = hour < 12 ? 'greetMorning' : hour < 18 ? 'greetDay' : 'greetEvening'
  return (T[lang] ?? T.de)[key]
}

function getAvailableTopics(fach) {
  return fach.kapitel.flatMap(kapitel =>
    kapitel.themen.flatMap(thema => [
      ...(thema.link ? [{ fach, kapitel, thema }] : []),
      ...(thema.sub || []).filter(item => item.link).map(item => ({ fach, kapitel, thema: item })),
    ])
  )
}

function getProgressData(readArticles) {
  const areas = CURRICULUM.map(fach => {
    const topics = getAvailableTopics(fach)
    const read = topics.filter(({ thema }) => Number(readArticles[thema.id] || 0) >= 1).length
    const chapters = fach.kapitel.map(kapitel => {
      const chapterTopics = getAvailableTopics({ ...fach, kapitel: [kapitel] })
      const chapterRead = chapterTopics.filter(({ thema }) => Number(readArticles[thema.id] || 0) >= 1).length
      return {
        kapitel,
        read: chapterRead,
        total: chapterTopics.length,
        pct: chapterTopics.length ? Math.round((chapterRead / chapterTopics.length) * 100) : 0,
      }
    }).filter(chapter => chapter.total > 0)
    return { fach, topics, chapters, read, total: topics.length, pct: topics.length ? Math.round((read / topics.length) * 100) : 0 }
  }).filter(area => area.total > 0)
  const topics = areas.flatMap(area => area.topics)
  const readTopics = topics.filter(({ thema }) => Number(readArticles[thema.id] || 0) >= 1)
  const unreadTopics = topics.filter(({ thema }) => Number(readArticles[thema.id] || 0) < 1)
  const nextTopic = topics.find(({ thema }) => Number(readArticles[thema.id] || 0) < 1) || topics[0] || null
  return { areas, topics, readTopics, unreadTopics, nextTopic }
}

function formatDuration(seconds, lang) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (hours > 0) return lang === 'fa' ? `${hours} ساعت ${minutes} دقیقه` : `${hours} h ${minutes} min`
  return lang === 'fa' ? `${minutes} دقیقه` : `${minutes} min`
}

function formatCompactDuration(seconds, lang) {
  const minutes = Math.round(Number(seconds || 0) / 60)
  if (minutes < 60) return lang === 'fa' ? `${minutes} د` : `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return lang === 'fa' ? `${hours} س ${rest} د` : `${hours} h ${rest} min`
}

function formatExamDate(value, lang) {
  if (!value) return '—'
  const locale = lang === 'fa' ? 'fa-IR' : lang === 'en' ? 'en-GB' : 'de-DE'
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

function getActivity(daysByDate, lang) {
  const locale = lang === 'fa' ? 'fa-IR' : lang === 'en' ? 'en-GB' : 'de-DE'
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - (41 - index))
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    const stored = daysByDate[key] || {}
    return {
      date,
      key,
      label: new Intl.DateTimeFormat(locale, { weekday: 'short', day: '2-digit', month: '2-digit' }).format(date),
      total: Number(stored.activeSeconds || 0),
      lessons: Number(stored.categories?.lessons || 0),
      practice: Number(stored.categories?.practice || 0),
      flashcards: Number(stored.categories?.flashcards || 0),
    }
  })
}

function getAreaLearningData(progress, leitner, mcqScores) {
  const readTopicIds = new Set(progress.readTopics.map(item => item.thema.id))

  return progress.areas.map(area => {
    const chapters = area.chapters.map(chapter => {
      const chapterTopics = area.topics.filter(item => item.kapitel.id === chapter.kapitel.id)
      const flashTopicIds = [...new Set(chapterTopics
        .map(item => item.thema.flashcardLink?.split('/').filter(Boolean).at(-1))
        .filter(Boolean))]
      const cardRecords = Object.entries(leitner)
        .filter(([cardId]) => flashTopicIds.some(topicId => cardId.startsWith(`${topicId}-`)))
        .map(([, record]) => record)
      const startedCards = cardRecords.filter(record => Number(record.seenCount || 0) > 0)
      const thirtyDayCards = startedCards.filter(record => record.status === 'mastered' || Number(record.box || 0) >= 5)
      const mcqTopicIds = mcqTopicIndex
        .filter(group => group.fachId === area.fach.id && group.kapitelId === chapter.kapitel.id)
        .flatMap(group => group.topics.map(topic => topic.id))
      const mcqResults = mcqTopicIds.map(topicId => mcqScores[topicId]).filter(Boolean)
      const attempted = mcqResults.reduce((sum, score) => sum + Number(score.attempted || 0), 0)
      const correct = mcqResults.reduce((sum, score) => sum + Number(score.correct || 0), 0)
      const nextTopic = chapterTopics.find(({ thema }) => !readTopicIds.has(thema.id))

      return {
        ...chapter,
        flashStarted: startedCards.length,
        flashThirtyDays: thirtyDayCards.length,
        flashPct: startedCards.length ? Math.round((thirtyDayCards.length / startedCards.length) * 100) : 0,
        mcqAttempted: attempted,
        mcqCorrect: correct,
        mcqPct: attempted ? Math.round((correct / attempted) * 100) : 0,
        nextTopic,
      }
    })
    const flashStarted = chapters.reduce((sum, chapter) => sum + chapter.flashStarted, 0)
    const flashThirtyDays = chapters.reduce((sum, chapter) => sum + chapter.flashThirtyDays, 0)
    const mcqAttempted = chapters.reduce((sum, chapter) => sum + chapter.mcqAttempted, 0)
    const mcqCorrect = chapters.reduce((sum, chapter) => sum + chapter.mcqCorrect, 0)
    return {
      ...area,
      chapters,
      flashStarted,
      flashThirtyDays,
      flashPct: flashStarted ? Math.round((flashThirtyDays / flashStarted) * 100) : 0,
      mcqAttempted,
      mcqCorrect,
      mcqPct: mcqAttempted ? Math.round((mcqCorrect / mcqAttempted) * 100) : 0,
    }
  })
}

export default function ProfilPage() {
  const { lang } = useLanguage()
  const t = T[lang] ?? T.de
  const dir = lang === 'fa' ? 'rtl' : 'ltr'
  const { user, isLoaded } = useUser()
  const { openUserProfile, signOut } = useClerk()
  const [view, setView] = useState('overview')
  const [pullState, setSyncState] = useState('loading')
  const [writeState, setWriteState] = useState(null)
  const syncState = pullState === 'synced' && writeState ? writeState : pullState
  const [syncAttempt, setSyncAttempt] = useState(0)
  const [progressReady, setProgressReady] = useState(false)
  const [progressOwner, setProgressOwner] = useState(null)
  const [leitner, setLeitner] = useState({})
  const [readArticles, setReadArticles] = useState({})
  const [mcqScores, setMcqScores] = useState({})
  const [learningHistory, setLearningHistory] = useState([])
  const [activitySummary, setActivitySummary] = useState({ totalSeconds: 0, streak: 0, visitedDays: 0, days: {} })
  const [settings, setSettings] = useState({ longBoxesEnabled: false })
  const [spitzname, setSpitzname] = useState('')
  const [fach, setFach] = useState('')
  const [stufe, setStufe] = useState('')
  const [saveState, setSaveState] = useState('idle')
  const [resetMsg, setResetMsg] = useState('')
  const [contact, setContact] = useState({ type: '', subject: '', message: '' })
  const [contactState, setContactState] = useState('idle')
  const [accessRequestState, setAccessRequestState] = useState('idle')
  const [accessRequestMessage, setAccessRequestMessage] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)
  const [openAreaId, setOpenAreaId] = useState(null)
  const [examArchive, setExamArchive] = useState({ loading: true, error: '', summary: EMPTY_EXAM_SUMMARY, attempts: [] })

  useEffect(() => {
    const email = user?.primaryEmailAddress?.emailAddress || user?.emailAddresses?.[0]?.emailAddress
    if (email === ADMIN_EMAIL) {
      setIsAdmin(true)
      return
    }
    fetch('/api/admin/session', { cache: 'no-store' })
      .then(r => r.json())
      .then(data => setIsAdmin(!!data.isAdmin))
      .catch(() => {})
  }, [user])

  useEffect(() => {
    if (!isLoaded || !user) return
    setSpitzname(user.firstName ?? '')
    setFach(user.unsafeMetadata?.fachrichtung ?? '')
    setStufe(user.unsafeMetadata?.ausbildungsstufe ?? '')
    setSettings(loadSettings(user.id))
    setSaveState('idle')
  }, [isLoaded, user?.id])

  useEffect(() => {
    if (!isLoaded || !user) return
    let cancelled = false
    const userId = user.id
    function readCache() {
      activateUserCache(userId)
      try {
        const read = projectReadState(loadReadState(userId))
        setReadArticles(read.articles)
        setLearningHistory(read.history)
      } catch {}
      try { setMcqScores(JSON.parse(localStorage.getItem('radyar_mcq_scores') || '{}')) } catch {}
      setLeitner(loadLeitnerState(userId))
      setActivitySummary(getActivitySummary(userId))
    }
    setProgressReady(false)
    setWriteState(null)
    setSyncState(navigator.onLine ? 'loading' : 'offline')
    async function sync() {
      try {
        readCache()
        if (!navigator.onLine) return
        // Check all sources: a cached session or partial failure must not look synced.
        const result = await syncLocalProgressToServer(userId, { force: true, throwOnError: true })
        if (cancelled) return
        readCache()
        if (!result) throw new Error('Progress sync interrupted')
        setSyncState(navigator.onLine ? 'synced' : 'offline')
      } catch {
        if (!cancelled) setSyncState(navigator.onLine ? 'error' : 'offline')
      } finally {
        if (!cancelled) {
          setProgressOwner(userId)
          setProgressReady(true)
        }
      }
    }
    void sync()
    const retry = () => setSyncAttempt(attempt => attempt + 1)
    const offline = () => setSyncState('offline')
    window.addEventListener('online', retry)
    window.addEventListener('offline', offline)
    return () => {
      cancelled = true
      window.removeEventListener('online', retry)
      window.removeEventListener('offline', offline)
    }
  }, [isLoaded, user?.id, syncAttempt])

  useEffect(() => {
    if (!user) return
    const refreshActivity = () => setActivitySummary(getActivitySummary(user.id))
    window.addEventListener('radyar:activity-updated', refreshActivity)
    return () => window.removeEventListener('radyar:activity-updated', refreshActivity)
  }, [user])

  useEffect(() => {
    if (!isLoaded || !user?.id) return undefined
    let active = true
    setExamArchive(current => ({ ...current, loading: true, error: '' }))
    fetch('/api/profile/exams', { cache: 'no-store' })
      .then(async response => {
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data.error || t.examUnavailable)
        return data
      })
      .then(data => {
        if (!active) return
        setExamArchive({ loading: false, error: '', summary: data.summary || EMPTY_EXAM_SUMMARY, attempts: data.attempts || [] })
      })
      .catch(error => {
        if (!active) return
        setExamArchive({ loading: false, error: error.message || t.examUnavailable, summary: EMPTY_EXAM_SUMMARY, attempts: [] })
      })
    return () => { active = false }
  }, [isLoaded, t.examUnavailable, user?.id])

  useEffect(() => {
    if (!user) return
    function handleSynced(event) {
      const { userId, read, mcqScores: synced, leitnerState } = event.detail || {}
      if (userId !== user.id) return
      if (read?.articles) setReadArticles(read.articles)
      if (read?.history) setLearningHistory(read.history)
      if (synced) setMcqScores(synced)
      if (leitnerState) setLeitner(leitnerState)
    }
    window.addEventListener('radyar:progress-synced', handleSynced)
    const handleSyncState = event => {
      if (event.detail?.userId === user.id) setSyncState(event.detail.state)
    }
    const handlePending = event => {
      if (event.detail?.userId === user.id) setWriteState(navigator.onLine ? 'loading' : 'offline')
    }
    window.addEventListener('radyar:progress-sync-state', handleSyncState)
    window.addEventListener('radyar:progress-pending', handlePending)
    const handleWrite = event => {
      if (event.detail?.userId === user.id) setWriteState(event.detail.saved ? null : navigator.onLine ? 'error' : 'offline')
    }
    window.addEventListener('radyar:write-settled', handleWrite)
    const handleRead = event => {
      if (event.detail?.userId !== user.id) return
      setReadArticles(event.detail.articles)
      setLearningHistory(event.detail.history)
    }
    window.addEventListener('radyar:read-updated', handleRead)
    return () => {
      window.removeEventListener('radyar:progress-synced', handleSynced)
      window.removeEventListener('radyar:progress-sync-state', handleSyncState)
      window.removeEventListener('radyar:progress-pending', handlePending)
      window.removeEventListener('radyar:write-settled', handleWrite)
      window.removeEventListener('radyar:read-updated', handleRead)
    }
  }, [user])

  const progress = useMemo(() => getProgressData(readArticles), [readArticles])
  const currentLeitner = useMemo(() => filterLeitnerState(leitner, flashcardIds), [leitner])
  const topicScores = useMemo(() => scoresByStudyTopic(mcqScores), [mcqScores])
  const areaLearningData = useMemo(
    () => getAreaLearningData(progress, currentLeitner, topicScores),
    [progress, currentLeitner, topicScores]
  )
  const activity = useMemo(() => getActivity(activitySummary.days || {}, lang), [activitySummary.days, lang])
  const activityTotals = useMemo(() => activity.reduce((totals, day) => ({
    lessons: totals.lessons + day.lessons,
    practice: totals.practice + day.practice,
    flashcards: totals.flashcards + day.flashcards,
    total: totals.total + day.lessons + day.practice + day.flashcards,
  }), { lessons: 0, practice: 0, flashcards: 0, total: 0 }), [activity])
  const maxActivityDay = Math.max(60, ...activity.map(day => day.lessons + day.practice + day.flashcards))

  if (!isLoaded) return <div className={styles.page}><Navbar /></div>
  if (!user) return (
    <div className={styles.page} dir={dir}>
      <Navbar />
      <div className={styles.inner}>
        <div className={styles.notLoggedIn}>
          <span className={styles.notLoggedIcon}><ProfileIcon name="trend" size={30} /></span>
          <span className={styles.sectionKicker}>{t.dashboardEyebrow}</span>
          <h2>{t.notLoggedTitle}</h2><p>{t.notLoggedSub}</p>
          <div className={styles.notLoggedFeatures}><span><ProfileIcon name="book" size={17} />{t.lessonsRead}</span><span><ProfileIcon name="target" size={17} />{t.mcqAccuracy}</span><span><ProfileIcon name="cards" size={17} />{t.cardsMastered}</span></div>
          <Link href="/sign-in" className={styles.primaryBtn}>{t.signIn}</Link>
        </div>
      </div>
    </div>
  )

  const subscription = getSubscription(user)
  const proAccess = getProAccess(user)
  const learningAccess = getLearningAccess(user)
  const proRequestKind = getProRequestKind(user)
  const proRequestStatus = accessRequestState === 'pending'
    ? 'pending'
    : learningAccess.proRequest?.status
  const records = Object.values(currentLeitner)
  const dueToday = records.filter(isDue).length
  const thirtyDayCards = records.filter(record =>
    Number(record.seenCount || 0) > 0 && (record.status === 'mastered' || Number(record.box || 0) >= 5)
  ).length
  const totalAttempted = Object.values(mcqScores).reduce((sum, score) => sum + Number(score.attempted || 0), 0)
  const totalCorrect = Object.values(mcqScores).reduce((sum, score) => sum + Number(score.correct || 0), 0)
  const mcqAccuracy = totalAttempted ? Math.round((totalCorrect / totalAttempted) * 100) : 0
  const overallPct = progress.topics.length ? Math.round((progress.readTopics.length / progress.topics.length) * 100) : 0
  const todayKey = localDateKey()
  const todayAttempted = Object.values(mcqScores).reduce(
    (sum, score) => sum + Number(score.daily?.[todayKey]?.attempted || (score.lastDate?.slice(0, 10) === todayKey ? score.lastSessionAttempted || 0 : 0)),
    0
  )
  const dailyGoal = Number(settings.mcqDailyGoal || 10)
  const dailyGoalPct = Math.min(100, Math.round((todayAttempted / dailyGoal) * 100))
  const wrongQuestionIds = [...new Set(Object.values(mcqScores).flatMap(score => score.wrongQuestionIds || []))]
  const startedCards = records.filter(record => Number(record.seenCount || 0) > 0).length
  const unpractisedMcq = mcqTopicIndex.flatMap(group =>
    group.topics.map(topic => ({ ...topic, fachId: group.fachId }))
  ).filter(topic => !topicScores[topic.id]).slice(0, 4)
  const topicLookup = new Map(progress.topics.map(item => [item.thema.id, item]))
  const recentTopics = learningHistory
    .slice()
    .sort((a, b) => new Date(b.learnedAt) - new Date(a.learnedAt))
    .map(item => topicLookup.get(item.topicId))
    .filter(Boolean)
    .slice(0, 10)
  const displayedRecentTopics = (recentTopics.length ? recentTopics : progress.readTopics.slice().reverse()).slice(0, 10)
  const connectedProviders = user.externalAccounts?.map(account => account.provider).filter(Boolean) || []
  const thirtyDayPct = startedCards ? Math.round((thirtyDayCards / startedCards) * 100) : 0
  const focusAreas = areaLearningData
    .filter(area => area.mcqAttempted > 0)
    .slice()
    .sort((left, right) => left.mcqPct - right.mcqPct)
    .slice(0, 3)
  const initials = (user.firstName?.[0] ?? user.emailAddresses?.[0]?.emailAddress?.[0] ?? '?').toUpperCase()
  const displayName = user.firstName || user.username || user.emailAddresses?.[0]?.emailAddress
  const memberSince = user.createdAt
    ? new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : lang === 'en' ? 'en-GB' : 'de-DE', { month: 'long', year: 'numeric' }).format(new Date(user.createdAt))
    : null

  async function handleSave() {
    setSaveState('saving')
    try {
      await user.update({
        firstName: spitzname,
        unsafeMetadata: { ...user.unsafeMetadata, fachrichtung: fach, ausbildungsstufe: stufe },
      })
      setSaveState('saved')
      setTimeout(() => setSaveState('idle'), 2500)
    } catch { setSaveState('idle') }
  }

  async function handleContact(event) {
    event.preventDefault()
    setContactState('sending')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...contact, page: window.location.href, lang }),
      })
      if (!response.ok) throw new Error('Request failed')
      setContact({ type: '', subject: '', message: '' })
      setContactState('sent')
    } catch { setContactState('error') }
  }

  async function handleResetFlashcards() {
    if (!window.confirm(t.resetFlashcardsAsk)) return
    resetLeitnerState(user.id)
    setLeitner({})
    setResetMsg(t.resetDone)
    try { await fetch('/api/progress/leitner', { method: 'DELETE' }) } catch {}
  }

  async function handleResetLearning() {
    if (!window.confirm(t.resetLearningAsk)) return
    let payload
    try { payload = resetReadProgress(user.id) } catch { setSyncState('error'); return }
    setReadArticles({})
    setLearningHistory([])
    setResetMsg(t.resetDone)
    const saved = await persistProgressWrite('read:reset', '/api/progress/read-status', payload, user.id)
    setSyncState(saved ? 'synced' : navigator.onLine ? 'error' : 'offline')
  }

  function selectView(nextView) {
    setView(nextView)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function requestProAccess() {
    setAccessRequestState('sending')
    setAccessRequestMessage('')
    try {
      const response = await fetch('/api/access-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'pro' }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || t.subscriptionRequestError)
      setAccessRequestState('pending')
      setAccessRequestMessage(data.emailSent === false ? t.subscriptionRequestSaved : t.subscriptionRequestSent)
      await user.reload()
    } catch (error) {
      setAccessRequestState('error')
      setAccessRequestMessage(error.message || t.subscriptionRequestError)
    }
  }

  return (
    <div className={styles.page} dir={dir}>
      <Navbar />
      <div className={styles.inner}>
        <div className={styles.dashboardShell}>
          <aside className={styles.sidebar}>
            <div className={styles.sidebarIdentity}>
              {user.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className={styles.sidebarAvatar} src={user.imageUrl} alt="" />
              ) : <div className={styles.sidebarAvatarFallback}>{initials}</div>}
              <span className={styles.sidebarEyebrow}>{t.profileLabel}</span>
              <strong className={styles.sidebarName}>{displayName}</strong>
              <span className={styles.sidebarEmail}>{user.emailAddresses?.[0]?.emailAddress}</span>
              {memberSince && <span className={styles.memberSince}>{t.memberSince} {memberSince}</span>}
            </div>
            <nav className={styles.profileNav} aria-label={t.profileLabel}>
              <button type="button" className={`${styles.profileNavLink} ${view === 'overview' ? styles.profileNavLinkActive : ''}`} onClick={() => selectView('overview')}>
                <span><ProfileIcon name="overview" size={18} /></span>{t.overview}
              </button>
              <button type="button" className={`${styles.profileNavLink} ${view === 'exams' ? styles.profileNavLinkActive : ''}`} onClick={() => selectView('exams')}>
                <span><ProfileIcon name="exam" size={18} /></span>{t.exams}
              </button>
              <button type="button" className={`${styles.profileNavLink} ${view === 'settings' ? styles.profileNavLinkActive : ''}`} onClick={() => selectView('settings')}>
                <span><ProfileIcon name="settings" size={18} /></span>{t.settings}
              </button>
              <button type="button" className={`${styles.profileNavLink} ${view === 'contact' ? styles.profileNavLinkActive : ''}`} onClick={() => selectView('contact')}>
                <span><ProfileIcon name="contact" size={18} /></span>{t.contact}
              </button>
            </nav>
            <div className={styles.accountActions}>
              {isAdmin && (
                <div className={styles.portalLinks} aria-label="Persönliche Bereiche">
                  <Link href="/andarun" className={styles.portalLinkAndarun}>
                    <span aria-hidden="true">J</span>
                    <strong>Jaminova</strong>
                    <small>Persönlicher Bereich</small>
                  </Link>
                  <Link href="/admin" className={styles.portalLinkAdmin}>
                    <span aria-hidden="true">⚙</span>
                    <strong>Admin-Bereich</strong>
                    <small>RadYar Verwaltung</small>
                  </Link>
                </div>
              )}
              <button type="button" className={styles.signOutButton} onClick={() => signOut({ redirectUrl: '/' })}>
                <ProfileIcon name="signout" size={18} />{t.signOut}
              </button>
            </div>
          </aside>

          <main className={styles.dashboardMain}>
            <div className={styles.syncStatus} data-state={syncState}>
              <span role="status" aria-live="polite"><i aria-hidden="true" />{syncState === 'loading' ? t.syncLoading : syncState === 'synced' ? t.syncSuccess : syncState === 'offline' ? t.syncOffline : t.syncError}</span>
              {(syncState === 'error' || syncState === 'offline') && <button type="button" className={styles.outlineBtn} onClick={() => setSyncAttempt(attempt => attempt + 1)}>{t.retry}</button>}
            </div>
            {(!progressReady || progressOwner !== user.id) && view === 'overview' ? (
              <div className={styles.progressLoading} role="status" aria-label={t.loadingProgress}>
                <p>{t.loadingProgress}</p><div className={styles.loadingHero} /><div className={styles.loadingMetrics}><span /><span /><span /></div><div className={styles.loadingPlan} />
              </div>
            ) : view === 'overview' ? (
              <>
                <section className={styles.progressHero}>
                  <div className={styles.heroCopy}>
                    <p className={styles.heroEyebrow}>{getGreeting(lang)}, {displayName}</p>
                    <h1>{t.dashboardTitle}</h1><p>{t.dashboardSub}</p>
                    <div className={styles.heroActions}>
                      {progress.nextTopic
                        ? <Link href={progress.nextTopic.thema.link} className={styles.primaryBtn}>{t.continueLearning}</Link>
                        : <Link href="/lernen" className={styles.primaryBtn}>{t.browseTopics}</Link>}
                      {dueToday > 0 && <Link prefetch={false} href="/flashcards" className={styles.heroSecondary}>{t.reviewCards} ({dueToday})</Link>}
                    </div>
                  </div>
                  <div className={styles.todaySnapshot}>
                    <div className={styles.todaySnapshotHead}><span>{t.todayDone}</span><strong>{todayAttempted >= dailyGoal ? '✓' : `${todayAttempted}/${dailyGoal}`}</strong></div>
                    <div className={styles.snapshotBar}><span style={{ width: `${dailyGoalPct}%` }} /></div>
                    <div className={styles.snapshotRows}>
                      <div><span><ProfileIcon name="cards" size={17} />{t.flashDue}</span><strong>{dueToday}</strong></div>
                      <div><span><ProfileIcon name="target" size={17} />{t.wrongQuestions}</span><strong>{wrongQuestionIds.length}</strong></div>
                      <div><span><ProfileIcon name="book" size={17} />{t.lessonsRead}</span><strong>{progress.readTopics.length}/{progress.topics.length}</strong></div>
                    </div>
                  </div>
                </section>

                <section className={styles.metricGrid} aria-label={t.learningBalance}>
                  <article className={styles.metricCard}><span className={styles.metricIcon}><ProfileIcon name="book" /></span><div><strong>{overallPct}%</strong><p>{t.lessonsRead}</p><small>{progress.readTopics.length} / {progress.topics.length}</small></div></article>
                  <article className={styles.metricCard}><span className={styles.metricIcon}><ProfileIcon name="target" /></span><div><strong>{totalAttempted ? `${mcqAccuracy}%` : '–'}</strong><p>{t.mcqAccuracy}</p><small>{totalCorrect} / {totalAttempted} {t.mcqCorrect}</small></div></article>
                  <article className={styles.metricCard}><span className={styles.metricIcon}><ProfileIcon name="cards" /></span><div><strong>{thirtyDayPct}%</strong><p>{t.cardsMastered}</p><small>{thirtyDayCards} / {startedCards}</small></div></article>
                </section>

                <section className={`${styles.card} ${styles.todayPlanCard}`}>
                  <div className={styles.sectionHeading}><div><span className={styles.sectionKicker}>{t.nextStep}</span><h2>{t.recommendations}</h2><p>{t.todayPlanSub}</p></div></div>
                  <div className={styles.recommendationGrid}>
                    <Link href={progress.nextTopic?.thema.link || '/lernen'} className={styles.recommendationItem}>
                      <span className={styles.recommendationIcon}><ProfileIcon name="book" /></span><div><small>01 · {t.nextLesson}</small><strong>{progress.nextTopic ? getThemaTitle(progress.nextTopic.thema, lang) : t.browseTopics}</strong><p>{progress.nextTopic ? `${getFachTitle(progress.nextTopic.fach, lang)} · ${getKapitelTitle(progress.nextTopic.kapitel, lang)}` : t.recentTopicsEmpty}</p></div><b>→</b>
                    </Link>
                    <Link prefetch={false} href="/flashcards" className={styles.recommendationItem}>
                      <span className={styles.recommendationIcon}><ProfileIcon name="cards" /></span><div><small>02 · {t.dueReview}</small><strong>{dueToday} {t.flashDue}</strong><p>{dueToday ? t.reviewCards : t.flashThirtyDaysHint}</p></div><b>→</b>
                    </Link>
                    <Link prefetch={false} href={wrongQuestionIds.length ? `/ueben/quiz?fragen=${wrongQuestionIds.join(',')}&n=${wrongQuestionIds.length}&from=${encodeURIComponent('/profil')}` : '/ueben'} className={styles.recommendationItem}>
                      <span className={styles.recommendationIcon}><ProfileIcon name="target" /></span><div><small>03 · {t.focusTraining}</small><strong>{wrongQuestionIds.length ? `${wrongQuestionIds.length} ${t.wrongQuestions}` : t.noWeakness}</strong><p>{wrongQuestionIds.length ? t.wrongQuestionsHint : t.noWeaknessHint}</p></div><b>→</b>
                    </Link>
                  </div>
                </section>

                <section className={`${styles.card} ${styles.focusCard}`}>
                  <div className={styles.sectionHeading}><div><span className={styles.sectionKicker}>{t.learningBalance}</span><h2>{t.weakAreas}</h2><p>{t.weakAreasSub}</p></div><Link prefetch={false} href="/ueben">{t.learnMcq} →</Link></div>
                  {focusAreas.length ? <div className={styles.focusList}>{focusAreas.map((area, index) => (
                    <div className={styles.focusRow} key={area.fach.id}>
                      <span className={styles.focusRank}>{String(index + 1).padStart(2, '0')}</span>
                      <div className={styles.focusIdentity}><Image src={`/fach/${area.fach.imageId || area.fach.id}.png`} alt="" width={34} height={34} /><div><strong>{getFachTitle(area.fach, lang)}</strong><small>{area.mcqCorrect}/{area.mcqAttempted} {t.mcqCorrect}</small></div></div>
                      <div className={styles.focusMeter}><span><i style={{ width: `${area.mcqPct}%` }} /></span><strong>{area.mcqPct}%</strong></div>
                      <Link prefetch={false} href={`/ueben/quiz?fach=${area.fach.id}&n=10&from=${encodeURIComponent('/profil')}`}>{t.practiceNow} →</Link>
                    </div>
                  ))}</div> : <div className={styles.focusEmpty}><ProfileIcon name="trend" size={25} /><div><strong>{t.noWeakness}</strong><p>{t.noWeaknessHint}</p></div><Link prefetch={false} href="/ueben">{t.startGoal} →</Link></div>}
                </section>

                <section className={`${styles.card} ${styles.activityCard}`}>
                  <div className={styles.sectionHeading}><div><span className={styles.sectionKicker}>{t.lastSixWeeks}</span><h2>{t.activity}</h2><p>{t.activitySub}</p></div></div>
                  <div className={styles.activitySummaryGrid}>
                    <div className={styles.activityTotalCard}><strong>{formatDuration(activityTotals.total, lang)}</strong><span>{t.activeTime}</span></div>
                    <div className={styles.activityTotalCard}><strong>{activitySummary.streak}</strong><span>{t.streak}</span></div>
                    <div><i className={styles.legendLessons} /><strong>{formatCompactDuration(activityTotals.lessons, lang)}</strong><span>{t.lessonsActivity}</span></div>
                    <div><i className={styles.legendPractice} /><strong>{formatCompactDuration(activityTotals.practice, lang)}</strong><span>{t.practiceActivity}</span></div>
                    <div><i className={styles.legendFlash} /><strong>{formatCompactDuration(activityTotals.flashcards, lang)}</strong><span>{t.flashActivity}</span></div>
                  </div>
                  <div className={styles.activityHeatmap} aria-label={t.lastSixWeeks}>
                    {activity.map(day => {
                      const chartTotal = day.lessons + day.practice + day.flashcards
                      const level = chartTotal ? Math.max(1, Math.ceil((chartTotal / maxActivityDay) * 4)) : 0
                      return (
                        <div className={`${styles.heatCell} ${styles[`heatLevel${level}`]}`} key={day.key} title={`${day.label}: ${formatCompactDuration(chartTotal, lang)}`} aria-label={`${day.label}: ${formatCompactDuration(chartTotal, lang)}`} />
                      )
                    })}
                  </div>
                  <div className={styles.activityLegend}>
                    <span><i className={styles.legendLessons} />{t.lessonsActivity}</span>
                    <span><i className={styles.legendPractice} />{t.practiceActivity}</span>
                    <span><i className={styles.legendFlash} />{t.flashActivity}</span>
                  </div>
                  <p className={styles.activityHint}>{t.activityTrackingHint}</p>
                </section>

                <section className={`${styles.card} ${styles.areaCard}`}>
                  <div className={styles.sectionHeading}>
                    <div><h2>{t.learningAreas}</h2><p>{t.learningAreasSub}</p></div>
                    <Link href="/lernen">{t.browseTopics} →</Link>
                  </div>
                  <div className={styles.areaList}>
                    {areaLearningData.map(area => {
                      const isOpen = openAreaId === area.fach.id
                      return (
                        <div className={`${styles.areaBlock} ${isOpen ? styles.areaBlockOpen : ''}`} key={area.fach.id}>
                          <button
                            type="button"
                            className={styles.areaRow}
                            onClick={() => setOpenAreaId(isOpen ? null : area.fach.id)}
                            aria-expanded={isOpen}
                          >
                            <div className={styles.areaIdentity}>
                              <span className={styles.areaIcon}>
                                <Image src={`/fach/${area.fach.imageId || area.fach.id}.png`} alt="" width={28} height={28} style={{ objectFit: 'contain', width: '100%', height: '100%' }} />
                              </span>
                              <div>
                                <strong>{getFachTitle(area.fach, lang)}</strong>
                                <small>{area.read} {t.completed} · {area.total} {t.available}</small>
                              </div>
                            </div>
                            <div className={styles.areaSummary}>
                              <span>{area.pct}% {t.readAvailable}</span>
                              <span>{area.flashThirtyDays}/{area.flashStarted} {t.flashThirtyDays}</span>
                              <span>{area.mcqAttempted ? `${area.mcqPct}% ${t.mcqCorrect}` : t.noMcqYet}</span>
                            </div>
                            <div className={styles.areaProgress}>
                              <div className={styles.areaBar}><span style={{ width: `${area.pct}%` }} /></div>
                              <strong>{area.pct}%</strong>
                            </div>
                            <span className={`${styles.areaChevron} ${isOpen ? styles.areaChevronOpen : ''}`} aria-label={isOpen ? t.closeArea : t.openArea}>›</span>
                          </button>
                          {isOpen && (
                            <div className={styles.areaDetails}>
                              {area.chapters.map(chapter => (
                                <article className={styles.chapterDetail} key={chapter.kapitel.id}>
                                  <div className={styles.chapterDetailHeading}>
                                    <div>
                                      <strong>{getKapitelTitle(chapter.kapitel, lang)}</strong>
                                      <small>{chapter.read}/{chapter.total} {t.readAvailable}</small>
                                    </div>
                                    <b>{chapter.pct}%</b>
                                  </div>
                                  <div className={styles.chapterDetailBar}><span style={{ width: `${chapter.pct}%` }} /></div>
                                  <div className={styles.chapterStats}>
                                    <span><b>{chapter.pct}%</b>{t.readAvailable}</span>
                                    <span><b>{chapter.flashThirtyDays}/{chapter.flashStarted}</b>{t.flashProgress}</span>
                                    <span><b>{chapter.mcqAttempted ? `${chapter.mcqPct}%` : '–'}</b>{chapter.mcqAttempted ? `${chapter.mcqCorrect}/${chapter.mcqAttempted} ${t.mcqCorrect}` : t.noMcqYet}</span>
                                  </div>
                                  {chapter.nextTopic && (
                                    <Link className={styles.nextStepLink} href={chapter.nextTopic.thema.link}>
                                      <span>{t.nextStep}</span>
                                      <strong>{getThemaTitle(chapter.nextTopic.thema, lang)} →</strong>
                                    </Link>
                                  )}
                                </article>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </section>

                <section className={styles.dashboardTwoCol}>
                  <div className={styles.card}>
                    <div className={styles.sectionHeading}><div><h2>{t.flashReport}</h2><p>{t.flashThirtyDaysHint}</p></div><Link prefetch={false} href="/flashcards">{t.toFlashcards} →</Link></div>
                    <div className={styles.flashReportGrid}>
                      <div><strong>{startedCards}</strong><span>{t.flashSeen}</span></div>
                      <div><strong>{dueToday}</strong><span>{t.flashDue}</span></div>
                      <div><strong>{thirtyDayCards} <small>({thirtyDayPct}%)</small></strong><span>{t.flashThirtyDays}</span></div>
                    </div>
                  </div>

                  <div className={styles.card}>
                    <div className={styles.sectionHeading}><div><h2>{t.dailyGoal}</h2><p>{todayAttempted} / {dailyGoal} · {t.todayDone}</p></div></div>
                    <div className={styles.goalBar}><span style={{ width: `${dailyGoalPct}%` }} /></div>
                    <div className={styles.goalActions}>
                      <strong>{todayAttempted >= dailyGoal ? `✓ ${t.goalReached}` : `${dailyGoal - todayAttempted} MCQs`}</strong>
                      <Link prefetch={false} href="/ueben">{t.startGoal} →</Link>
                    </div>
                    {wrongQuestionIds.length > 0 && (
                      <div className={styles.practiceCallout}>
                        <div><strong>{t.wrongQuestions}</strong><small>{wrongQuestionIds.length} · {t.wrongQuestionsHint}</small></div>
                        <Link prefetch={false} href={`/ueben/quiz?fragen=${wrongQuestionIds.join(',')}&n=${wrongQuestionIds.length}&from=${encodeURIComponent('/profil')}`}>{t.repeatWrong} →</Link>
                      </div>
                    )}
                    {unpractisedMcq.length > 0 && (
                      <div className={styles.unpractisedList}>
                        <strong>{t.unlearnedMcq}</strong>
                        {unpractisedMcq.map(topic => (
                          <Link prefetch={false} key={topic.id} href={`/ueben/quiz?fach=${topic.fachId}&n=10&themen=${topic.id}&from=${encodeURIComponent('/profil')}`}>
                            <span>{topic.title[lang] || topic.title.de}</span><b>{t.practiceNow} →</b>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                <section className={styles.lessonColumns}>
                  <div className={styles.card}>
                    <div className={styles.sectionHeading}><div><h2>{t.recentTopics}</h2></div></div>
                    {displayedRecentTopics.length ? (
                      <div className={styles.lessonList}>
                        {displayedRecentTopics.map(({ fach: area, kapitel, thema }) => (
                          <Link key={thema.id} href={thema.link}><span>✓</span><div><strong>{getThemaTitle(thema, lang)}</strong><small>{getFachTitle(area, lang)} · {getKapitelTitle(kapitel, lang)}</small></div></Link>
                        ))}
                      </div>
                    ) : <p className={styles.emptyState}>{t.recentTopicsEmpty}</p>}
                  </div>
                  <div className={styles.card}>
                    <div className={styles.sectionHeading}><div><h2>{t.unreadLessons}</h2></div></div>
                    <div className={styles.lessonProgressHighlight}>
                      <strong>{progress.readTopics.length}<small> / {progress.topics.length}</small></strong>
                      <span>{t.lessonsRead}</span>
                    </div>
                    <div className={styles.lessonList}>
                      {progress.unreadTopics.slice(0, 10).map(({ fach: area, thema }) => (
                        <Link key={thema.id} href={thema.link}><span>○</span><div><strong>{getThemaTitle(thema, lang)}</strong><small>{getFachTitle(area, lang)} · {t.openLesson}</small></div></Link>
                      ))}
                    </div>
                  </div>
                </section>
              </>
            ) : view === 'exams' ? (
              <div className={styles.examArchiveView}>
                <div className={styles.settingsHeader}><span>{t.profileLabel}</span><h1>{t.examArchiveTitle}</h1><p>{t.examArchiveSub}</p></div>
                {examArchive.loading ? <div className={styles.examArchiveState}><span className={styles.examArchiveLoader} />{t.examLoading}</div> : examArchive.error ? (
                  <div className={`${styles.examArchiveState} ${styles.examArchiveError}`}>{examArchive.error}</div>
                ) : (
                  <>
                    <section className={styles.examArchiveSummary} aria-label={t.examArchiveTitle}>
                      <article><span><ProfileIcon name="exam" size={20} /></span><div><strong>{examArchive.summary.totalExams.toLocaleString(lang === 'fa' ? 'fa-IR' : undefined)}</strong><small>{t.examTotal}</small></div></article>
                      <article><span><ProfileIcon name="trend" size={20} /></span><div><strong>{examArchive.summary.scoredExams ? `${examArchive.summary.averagePercentage.toLocaleString(lang === 'fa' ? 'fa-IR' : undefined)}٪` : '—'}</strong><small>{t.examAverage}</small></div></article>
                      <article><span><ProfileIcon name="target" size={20} /></span><div><strong>{examArchive.summary.scoredExams ? `${examArchive.summary.bestPercentage.toLocaleString(lang === 'fa' ? 'fa-IR' : undefined)}٪` : '—'}</strong><small>{t.examBest}</small></div></article>
                      <article><span><ProfileIcon name="cards" size={20} /></span><div><strong>{examArchive.summary.totalMaxScore ? `${examArchive.summary.totalScore.toLocaleString(lang === 'fa' ? 'fa-IR' : undefined)} / ${examArchive.summary.totalMaxScore.toLocaleString(lang === 'fa' ? 'fa-IR' : undefined)}` : '—'}</strong><small>{t.examPoints}</small></div></article>
                    </section>

                    {examArchive.summary.feedbackPending > 0 ? (
                      <div className={styles.examFeedbackAlert}><span>!</span><strong>{examArchive.summary.feedbackPending.toLocaleString(lang === 'fa' ? 'fa-IR' : undefined)} {t.examFeedbackPending}</strong><small>{t.examContinueFeedback}</small></div>
                    ) : null}

                    {examArchive.attempts.length ? (
                      <section className={styles.examArchiveList}>
                        {examArchive.attempts.map(attempt => {
                          const scoreTone = attempt.percentage >= 80 ? 'high' : attempt.percentage >= 55 ? 'mid' : 'low'
                          return (
                            <article className={styles.examArchiveCard} key={attempt.id}>
                              <div className={styles.examArchiveScore} data-tone={scoreTone}>
                                <strong>{attempt.resultAvailable ? `${Number(attempt.percentage).toLocaleString(lang === 'fa' ? 'fa-IR' : undefined)}٪` : '—'}</strong>
                                <small>{t.examScore}</small>
                              </div>
                              <div className={styles.examArchiveBody}>
                                <div className={styles.examArchiveTitleRow}><h2>{attempt.title}</h2><span className={attempt.feedbackCompleted ? styles.examFeedbackDone : styles.examFeedbackPending}>{attempt.feedbackCompleted ? `✓ ${t.examFeedbackDone}` : t.examFeedbackPending}</span></div>
                                {attempt.description ? <p>{attempt.description}</p> : null}
                                <div className={styles.examArchiveMeta}>
                                  <span>{formatExamDate(attempt.submittedAt, lang)}</span>
                                  <span>{t.examBy}: {attempt.organizerName}</span>
                                  <span>{attempt.resultAvailable ? `${attempt.score.toLocaleString(lang === 'fa' ? 'fa-IR' : undefined)} / ${attempt.maxScore.toLocaleString(lang === 'fa' ? 'fa-IR' : undefined)} ${t.examScore}` : t.examResultHidden}</span>
                                  {attempt.resultAvailable && attempt.negativePoints ? <span>{t.examDeduction}: −{attempt.negativePoints.toLocaleString(lang === 'fa' ? 'fa-IR' : undefined)}</span> : null}
                                </div>
                              </div>
                              <Link className={styles.examArchiveAction} href={`/exam/${attempt.publicCode}`}>{attempt.feedbackCompleted ? t.examOpen : t.examContinueFeedback}<b>→</b></Link>
                            </article>
                          )
                        })}
                      </section>
                    ) : (
                      <section className={styles.examArchiveEmpty}><span><ProfileIcon name="exam" size={30} /></span><h2>{t.examEmpty}</h2><p>{t.examEmptyHint}</p></section>
                    )}
                  </>
                )}
              </div>
            ) : view === 'settings' ? (
              <div className={styles.settingsView}>
                <div className={styles.settingsHeader}><span>{t.profileLabel}</span><h1>{t.settings}</h1></div>
                <section className={styles.card}>
                  <div className={styles.sectionHeading}><div><h2>{t.subscriptionTitle}</h2></div></div>
                  <div className={styles.settingsRow}>
                    <div className={styles.settingsText}>
                      {proAccess.active ? (
                        <strong>
                          {proAccess.source === 'trial' ? t.subscriptionTrialUntil : t.subscriptionActiveUntil}{' '}
                          {proAccess.until ? new Date(proAccess.until).toLocaleDateString(lang === 'fa' ? 'fa-IR' : lang === 'en' ? 'en-GB' : 'de-DE') : '—'}
                          {subscription.promo && <span className={styles.badge} style={{ marginInlineStart: 8 }}>{t.subscriptionPromoBadge}</span>}
                        </strong>
                      ) : (
                        <strong>{t.subscriptionInactive}</strong>
                      )}
                      <p>{t.subscriptionManualHint}</p>
                    </div>
                    {(!proAccess.active || proAccess.source === 'trial') && proRequestStatus !== 'pending' && (
                      <button type="button" className={styles.outlineBtn} onClick={requestProAccess} disabled={accessRequestState === 'sending'}>
                        {accessRequestState === 'sending' ? t.requestSending : proRequestKind === 'renewal' ? t.subscriptionRenewCta : t.subscriptionActivateCta}
                      </button>
                    )}
                  </div>
                  <div className={styles.settingsDivider} />
                  <div className={styles.subscriptionOffer}>
                    <strong>{proRequestKind === 'renewal' ? t.subscriptionRenewalBanner : t.subscriptionPromoBanner}</strong>
                    {proRequestStatus === 'pending' ? <span className={styles.requestPending}>{t.subscriptionPending}</span> : null}
                    {accessRequestMessage ? <span className={accessRequestState === 'error' ? styles.errorText : styles.successText}>{accessRequestMessage}</span> : null}
                  </div>
                </section>

                <section className={styles.card}>
                  <div className={styles.sectionHeading}><div><h2>{t.clerkData}</h2><p>{t.clerkDataHint}</p></div></div>
                  <div className={styles.accountDataGrid}>
                    <div><span>{t.primaryEmail}</span><strong>{user.primaryEmailAddress?.emailAddress || t.noValue}</strong></div>
                    <div><span>{t.username}</span><strong>{user.username || t.noValue}</strong></div>
                    <div><span>{t.loginOrigin}</span><strong>{connectedProviders.length ? connectedProviders.join(', ') : 'E-Mail / Passwort'}</strong></div>
                    <div><span>{t.lastSignIn}</span><strong>{user.lastSignInAt ? new Date(user.lastSignInAt).toLocaleString() : t.noValue}</strong></div>
                  </div>
                  <div className={styles.clerkAction}>
                    <button type="button" className={styles.outlineBtn} onClick={() => openUserProfile()}>{t.manageAccount}</button>
                  </div>
                </section>

                <section className={styles.card}>
                  <div className={styles.sectionHeading}><div><h2>{t.profileSection}</h2></div></div>
                  <div className={styles.form}>
                    <div className={styles.fieldGroup}>
                      <label className={styles.label} htmlFor="nickname">{t.nickname}</label>
                      <input id="nickname" className={styles.input} value={spitzname} onChange={event => setSpitzname(event.target.value)} />
                    </div>
                    <div className={styles.fieldRow}>
                      <div className={styles.fieldGroup}>
                        <label className={styles.label} htmlFor="specialty">{t.specialty}</label>
                        <select id="specialty" className={styles.select} value={fach} onChange={event => setFach(event.target.value)}>
                          <option value="">{t.select}</option>
                          {(FACH_OPTS[lang] ?? FACH_OPTS.de).map(option => <option key={option}>{option}</option>)}
                        </select>
                      </div>
                      <div className={styles.fieldGroup}>
                        <label className={styles.label} htmlFor="level">{t.level}</label>
                        <select id="level" className={styles.select} value={stufe} onChange={event => setStufe(event.target.value)}>
                          <option value="">{t.select}</option>
                          {(STUFE_OPTS[lang] ?? STUFE_OPTS.de).map(option => <option key={option}>{option}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className={styles.formFooter}>
                      {saveState === 'saved' && <span className={styles.successText}>{t.saved}</span>}
                      <button type="button" className={styles.saveBtn} onClick={handleSave} disabled={saveState === 'saving'}>{saveState === 'saving' ? t.saving : t.save}</button>
                    </div>
                  </div>
                </section>

                <section className={styles.card}>
                  <div className={styles.sectionHeading}><div><h2>{t.appSettings}</h2></div></div>
                  <div className={styles.settingsRow}>
                    <div className={styles.settingsText}><strong>{t.dailyGoal}</strong><p>{t.dailyGoalHint}</p></div>
                    <select
                      className={styles.goalSelect}
                      value={settings.mcqDailyGoal || 10}
                      onChange={event => {
                        const next = { ...settings, mcqDailyGoal: Number(event.target.value) }
                        setSettings(next); saveSettings(next, user.id)
                      }}
                    >
                      {[5, 10, 15, 20, 30, 50].map(value => <option key={value} value={value}>{value} MCQs</option>)}
                    </select>
                  </div>
                  <div className={styles.settingsDivider} />
                  <div className={styles.settingsRow}>
                    <div className={styles.settingsText}><strong>{t.longBoxesLabel}</strong><p>{t.longBoxesHint}</p></div>
                    <button type="button" className={`${styles.toggleSwitch} ${settings.longBoxesEnabled ? styles.toggleSwitchActive : ''}`}
                      onClick={() => {
                        const next = { ...settings, longBoxesEnabled: !settings.longBoxesEnabled }
                        setSettings(next); saveSettings(next, user.id)
                      }} role="switch" aria-checked={settings.longBoxesEnabled}>
                      <span className={styles.toggleKnob} />
                    </button>
                  </div>
                </section>

                <section className={`${styles.card} ${styles.dangerCard}`}>
                  <div className={styles.sectionHeading}><div><h2>{t.dangerZone}</h2><p>{t.dangerHint}</p></div></div>
                  <div className={styles.dangerActions}>
                    <button type="button" className={styles.dangerBtn} onClick={handleResetFlashcards}>{t.resetFlashcards}</button>
                    <button type="button" className={styles.dangerBtn} onClick={handleResetLearning}>{t.resetLearning}</button>
                  </div>
                  {resetMsg && <p className={styles.successText}>{resetMsg}</p>}
                </section>
              </div>
            ) : (
              <div className={styles.settingsView}>
                <div className={styles.settingsHeader}><span>{t.profileLabel}</span><h1>{t.contactTitle}</h1></div>
                <section className={`${styles.card} ${styles.contactCard}`} id="contact-form">
                  <div className={styles.sectionHeading}><div><h2>{t.contactTitle}</h2><p>{t.contactSub}</p></div></div>
                  <form className={styles.form} onSubmit={handleContact}>
                    <div className={styles.fieldGroup}>
                      <label className={styles.label} htmlFor="problem-type">{t.problemType}</label>
                      <select id="problem-type" className={styles.select} required value={contact.type} onChange={event => {
                        const value = event.target.value
                        const isOther = value === t.problemTypes[t.problemTypes.length - 1]
                        setContact(prev => ({ ...prev, type: value, subject: isOther ? prev.subject : '' }))
                      }}>
                        <option value="">{t.select}</option>{t.problemTypes.map(option => <option key={option}>{option}</option>)}
                      </select>
                    </div>
                    {contact.type === t.problemTypes[t.problemTypes.length - 1] && (
                      <div className={styles.fieldGroup}>
                        <label className={styles.label} htmlFor="subject">{t.subject}</label>
                        <input id="subject" className={styles.input} required maxLength={120} placeholder={t.subjectPlaceholder} value={contact.subject} onChange={event => setContact({ ...contact, subject: event.target.value })} />
                      </div>
                    )}
                    <div className={styles.fieldGroup}>
                      <label className={styles.label} htmlFor="message">{t.message}</label>
                      <textarea id="message" className={styles.textarea} required minLength={10} maxLength={3000} placeholder={t.messagePlaceholder} value={contact.message} onChange={event => setContact({ ...contact, message: event.target.value })} />
                    </div>
                    <div className={styles.formFooter}>
                      {contactState === 'sent' && <span className={styles.successText}>{t.sent}</span>}
                      {contactState === 'error' && <span className={styles.errorText}>{t.sendError}</span>}
                      <button className={styles.saveBtn} disabled={contactState === 'sending'}>{contactState === 'sending' ? t.sending : t.send}</button>
                    </div>
                  </form>
                </section>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
