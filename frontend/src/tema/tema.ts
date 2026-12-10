import { createTheme } from '@mui/material/styles'

export const COLORES = {
  navy: '#0a1628',
  navy2: '#10264a',
  blue: '#2563eb',
  blueDark: '#1d4ed8',
  blueLight: '#60a5fa',
  cyan: '#22d3ee',
  ink: '#0b1220',
  muted: '#526077',
  line: '#e6eaf2',
  surface: '#f5f7fb',
  tint: '#eef4ff',
  tintStrong: '#dbe7ff',
}

export const FUENTE = '"Plus Jakarta Sans Variable", system-ui, "Segoe UI", Roboto, sans-serif'

export const GRADIENTE = `linear-gradient(135deg, ${COLORES.blue} 0%, ${COLORES.cyan} 100%)`

export const GRADIENTE_TEXTO = {
  background: `linear-gradient(90deg, ${COLORES.blueLight}, ${COLORES.cyan})`,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
}

export const FONDO_OSCURO = `linear-gradient(180deg, ${COLORES.navy} 0%, ${COLORES.navy2} 100%)`

interface Acento {
  main: string
  dark: string
  light: string
}

const ACENTO_PUBLICO: Acento = { main: COLORES.blue, dark: COLORES.blueDark, light: COLORES.blueLight }

export function crearTema(acento: Acento = ACENTO_PUBLICO) {
  return createTheme({
    palette: {
      primary: { main: acento.main, dark: acento.dark, light: acento.light },
      secondary: { main: COLORES.cyan },
      text: { primary: COLORES.ink, secondary: COLORES.muted },
      divider: COLORES.line,
      background: { default: COLORES.surface, paper: '#ffffff' },
      success: { main: '#059669' },
      warning: { main: '#d97706' },
      error: { main: '#dc2626' },
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: FUENTE,
      h1: { fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.05 },
      h2: { fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.15 },
      h4: { fontWeight: 800, letterSpacing: '-0.025em' },
      h5: { fontWeight: 800, letterSpacing: '-0.02em' },
      h6: { fontWeight: 700, letterSpacing: '-0.01em' },
      subtitle1: { fontWeight: 700 },
      overline: { fontWeight: 700, letterSpacing: '0.16em' },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 999,
            paddingLeft: 18,
            paddingRight: 18,
            transition: 'transform .15s ease, box-shadow .2s ease, background-color .2s ease, filter .2s ease',
            '&.MuiButton-contained:not(.Mui-disabled):hover': {
              transform: 'translateY(-1px)',
              boxShadow: '0 8px 18px -8px var(--rol-sombra)',
              filter: 'brightness(1.04)',
            },
          },
          sizeLarge: { padding: '13px 28px', fontSize: '1rem' },
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            border: `1px solid ${COLORES.line}`,
            borderRadius: 18,
            transition: 'box-shadow .25s ease, border-color .25s ease',
          },
        },
      },
      MuiPaper: {
        styleOverrides: { rounded: { borderRadius: 18 } },
      },
      MuiDialog: {
        styleOverrides: {
          paper: { borderRadius: 20, animation: 'md-dialogo .28s cubic-bezier(.2,.8,.2,1)' },
        },
      },
      MuiTextField: {
        defaultProps: { size: 'small', fullWidth: true },
      },
      MuiOutlinedInput: {
        styleOverrides: { root: { backgroundColor: '#fff' } },
      },
      MuiChip: {
        styleOverrides: { root: { fontWeight: 600 } },
      },
      MuiTooltip: {
        defaultProps: { arrow: true },
      },
      MuiAccordion: {
        defaultProps: { elevation: 0, disableGutters: true },
        styleOverrides: {
          root: {
            border: `1px solid ${COLORES.line}`,
            borderRadius: 16,
            overflow: 'hidden',
            '&::before': { display: 'none' },
            '&:not(:last-of-type)': { marginBottom: 12 },
            '&.Mui-expanded': { borderColor: COLORES.tintStrong, boxShadow: '0 16px 40px -28px rgba(37,99,235,.45)' },
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: { transition: 'background-color .15s ease' },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 700,
            color: COLORES.muted,
            fontSize: '0.78rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            backgroundColor: COLORES.surface,
          },
        },
      },
    },
  })
}

export const temaPublico = crearTema()

export interface ColorSucursal {
  main: string
  suave: string
  texto: string
}

const PALETA_SUCURSALES: ColorSucursal[] = [
  { main: '#0284c7', suave: '#e0f2fe', texto: '#075985' },
  { main: '#ea580c', suave: '#ffedd5', texto: '#9a3412' },
  { main: '#059669', suave: '#d1fae5', texto: '#065f46' },
  { main: '#9333ea', suave: '#f3e8ff', texto: '#6b21a8' },
]

export function colorSucursal(idSucursal: number): ColorSucursal {
  const indice = ((idSucursal - 1) % PALETA_SUCURSALES.length + PALETA_SUCURSALES.length) % PALETA_SUCURSALES.length
  return PALETA_SUCURSALES[indice]
}
