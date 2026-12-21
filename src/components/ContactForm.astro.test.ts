import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import ContactForm from './ContactForm.astro';

describe('ContactForm.astro', () => {
  it('renderiza', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(ContactForm, {
      props: { successMessage: 'Gracias', errorMessage: 'Error' }
    });
    expect(html).toContain('data-contact-form');
  });
});
