import { expect, it } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { storeFilter } from './filterApi';

function FilterInShell() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <>
      <button type="button" onClick={() => storeFilter({}, true, navigate)}>
        Apply filter
      </button>
      <output>{`${location.pathname}${location.search}${location.hash}`}</output>
    </>
  );
}

it.each(['/preview', '/beta', ''])('preserves the destination and search while updating filters from the %s shell', async (prefix) => {
  const path = `${prefix}/insights/dashboard?tab=overview`;
  jsdomReconfigure({ url: `https://test.com${path}` });
  try {
    render(
      <MemoryRouter initialEntries={[path]} future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
        <Routes>
          <Route path="*" element={<FilterInShell />} />
        </Routes>
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Apply filter' }));
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('/insights/dashboard?tab=overview#tags='));
  } finally {
    jsdomReconfigure({ url: 'https://test.com/' });
  }
});
