import { render, screen } from '@testing-library/react'
import Logo from '../components/common/Logo'

describe('Logo SIGIS', () => {
  it('affiche le nom officiel', () => {
    render(<Logo />)
    expect(screen.getByRole('img', { name: /SIGIS/i })).toBeInTheDocument()
  })
})
