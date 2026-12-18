import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockList, renderRoute } from '../test/Utils';

describe('/about route', () => {
  it('is reachable from the navigation link', async () => {
    const user = userEvent.setup();
    mockList();
    const router = renderRoute('/characters?page=1');

    await user.click(await screen.findByRole('link', { name: 'About' }));

    expect(await screen.findByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/about');
  });

  it('shows the author info', async () => {
    renderRoute('/about');

    expect(await screen.findByRole('heading', { name: 'Author' })).toBeInTheDocument();
    expect(screen.getByText('Aleh Kapusta')).toBeInTheDocument();
    expect(screen.getByText(/Poznań, Poland/)).toBeInTheDocument();
    expect(screen.getByText(/Stack:/)).toBeInTheDocument();
  });

  it.each([
    ['GitHub', 'https://github.com/Dj-Rom'],
    ['LinkedIn', 'https://www.linkedin.com/in/aleh-kapusta/'],
    ['RS School React course', 'https://rs.school/courses/reactjs'],
  ])('has the "%s" link opening in a new tab', async (name, href) => {
    renderRoute('/about');

    const link = await screen.findByRole('link', { name });

    expect(link).toHaveAttribute('href', href);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noreferrer'));
  });
});
