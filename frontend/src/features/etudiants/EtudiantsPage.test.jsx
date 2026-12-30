import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useToast } from '../../contexts/ToastContext'
import { api } from '../../services/api'
import EtudiantsPage from './EtudiantsPage'

vi.mock('../../contexts/ToastContext', () => ({ useToast: vi.fn() }))
vi.mock('../../services/api', () => ({ api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() } }))

describe('création de compte étudiant depuis le dossier', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useToast.mockReturnValue({ success: vi.fn(), error: vi.fn() })
    api.get.mockImplementation((path) => {
      if (path === '/api/etudiants') return Promise.resolve([])
      if (path === '/api/users') return Promise.resolve([])
      if (path === '/api/referentiel/specialites') return Promise.resolve([])
      return Promise.resolve([])
    })
    api.post.mockResolvedValue({ id: 1, matricule: 'ETU-NEW', utilisateur_id: 7 })
  })

  it('crée le dossier et le compte lié via le parcours transactionnel', async () => {
    const user = userEvent.setup()
    render(<EtudiantsPage mode="creation" />)

    await user.type(screen.getByLabelText('Matricule'), 'ETU-NEW')
    await user.type(screen.getByLabelText('Nom'), 'Nouveau')
    await user.type(screen.getByLabelText('Prénom'), 'Étudiant')
    await user.click(screen.getByLabelText('Créer aussi le compte de connexion étudiant'))
    await user.type(screen.getByLabelText('Mot de passe initial'), 'initial-pass-123')
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/api/etudiants/avec-compte', {
        matricule: 'ETU-NEW',
        nom: 'Nouveau',
        prenom: 'Étudiant',
        username: 'ETU-NEW',
        password: 'initial-pass-123',
      })
    })
  })
})
