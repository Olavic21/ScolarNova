import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Connexion from './pages/Connexion'
import Placeholder from './pages/Placeholder'
import SaisieNotes from './pages/enseignant/SaisieNotes'
import { menus } from './data/menus'

// Écrans déjà réalisés : "espace/chemin" -> composant. Les autres affichent un écran provisoire.
const realises = {
  'enseignant/saisie-notes': SaisieNotes,
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/connexion" replace />} />
      <Route path="/connexion" element={<Connexion />} />
      {Object.keys(menus).map((role) => (
        <Route key={role} path={`/${role}`} element={<Layout role={role} />}>
          <Route index element={<Navigate to={menus[role][0].path} replace />} />
          {menus[role].map((m) => {
            const Page = realises[`${role}/${m.path}`]
            return (
              <Route
                key={m.path}
                path={m.path}
                element={Page ? <Page /> : <Placeholder titre={m.label} />}
              />
            )
          })}
        </Route>
      ))}
    </Routes>
  )
}
