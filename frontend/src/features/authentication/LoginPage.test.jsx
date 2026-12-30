import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import LoginPage from './LoginPage'

vi.mock('../../contexts/AuthContext', () => ({ useAuth: vi.fn() }))

function CurrentPath() {
  const location = useLocation()
  return <p>Destination : {location.pathname}</p>
}

function renderLogin(initialEntry = '/connexion') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/connexion/*" element={<LoginPage />} />
        <Route path="*" element={<CurrentPath />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('parcours de connexion SIGIS', () => {
  const login = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    useAuth.mockReturnValue({ user: null, loading: false, login })
  })

  it('propose les deux portails depuis la page d’accueil de connexion', () => {
    renderLogin()

    expect(screen.getByRole('link', { name: /Espace de gestion/ })).toHaveAttribute('href', '/connexion/gestion')
    expect(screen.getByRole('link', { name: /Espace étudiant/ })).toHaveAttribute('href', '/connexion/etudiant')
  })

  it('envoie le formulaire étudiant au portail étudiant et redirige par rôle', async () => {
    const user = userEvent.setup()
    login.mockResolvedValue({ role: 'etudiant' })
    renderLogin('/connexion/etudiant')

    expect(screen.getByLabelText('Matricule ou identifiant')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Matricule ou identifiant'), 'ETU-001')
    await user.type(screen.getByLabelText('Mot de passe'), 'secret')
    await user.click(screen.getByLabelText('Se souvenir de moi sur cet appareil'))
    await user.click(screen.getByRole('button', { name: 'Se connecter' }))

    await waitFor(() => expect(login).toHaveBeenCalledWith('ETU-001', 'secret', 'etudiant', true))
    expect(await screen.findByText('Destination : /etudiant')).toBeInTheDocument()
  })

  it('connecte un compte de gestion avec le portail sélectionné et son rôle effectif', async () => {
    const user = userEvent.setup()
    login.mockResolvedValue({ role: 'scolarite' })
    renderLogin({
      pathname: '/connexion',
      state: { from: { pathname: '/scolarite/dossiers' } },
    })

    await user.click(screen.getByRole('link', { name: /Espace de gestion/ }))
    await user.type(screen.getByLabelText('Identifiant'), 'scol1')
    await user.type(screen.getByLabelText('Mot de passe'), 'secret')
    await user.click(screen.getByRole('button', { name: 'Se connecter' }))

    await waitFor(() => expect(login).toHaveBeenCalledWith('scol1', 'secret', 'gestion', false))
    expect(await screen.findByText('Destination : /scolarite/dossiers')).toBeInTheDocument()
  })

  it('permet d’afficher le mot de passe et présente le refus de portail', async () => {
    const user = userEvent.setup()
    login.mockRejectedValue(Object.assign(new Error('Ce compte étudiant ne peut pas utiliser le portail de gestion.'), { status: 403 }))
    renderLogin('/connexion/gestion')

    const password = screen.getByLabelText('Mot de passe')
    await user.type(password, 'secret')
    await user.click(screen.getByRole('button', { name: 'Afficher le mot de passe' }))
    expect(password).toHaveAttribute('type', 'text')
    await user.type(screen.getByLabelText('Identifiant'), 'ETU-001')
    await user.click(screen.getByRole('button', { name: 'Se connecter' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('ne peut pas utiliser le portail de gestion')
  })
})
