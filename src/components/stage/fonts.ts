import { Mrs_Saint_Delafield } from 'next/font/google'

/** The handwriting of the signature. Only fetched when the stage starts. */
const signature = Mrs_Saint_Delafield({ weight: '400', subsets: ['latin'], preload: false, display: 'swap' })

export const SIGNATURE = signature.style.fontFamily

export const loadStageFonts = () => document.fonts.load(`400 100px ${SIGNATURE}`, 'Mayer Frieg').catch(() => null)
