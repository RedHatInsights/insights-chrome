import { render } from '@testing-library/react';
import DownloadIcon from '@patternfly/react-icons/dist/dynamic/icons/download-icon';
import ServiceIcon, { FavorableIcons } from './ServiceIcon';

it('renders the download icon when DownloadIcon is requested', () => {
  const { container: expected } = render(<DownloadIcon />);
  const { container: placeholder } = render(<ServiceIcon />);
  const { container } = render(<ServiceIcon icon={FavorableIcons.DownloadIcon} />);

  expect(container.querySelector('svg')).not.toBeNull();
  expect(container.innerHTML).toBe(expected.innerHTML);
  expect(container.innerHTML).not.toBe(placeholder.innerHTML);
});
