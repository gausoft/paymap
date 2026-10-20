import { describe, expect, it } from 'vitest';

import { webUrlSchema } from '../src/schema/primitives';

describe('web URL', () => {
  it('accepts http and https', () => {
    expect(webUrlSchema.safeParse('https://www.fedapay.com/pricing').success).toBe(true);
    expect(webUrlSchema.safeParse('http://example.org').success).toBe(true);
  });

  it('rejects a script or data URL, which a link would run when clicked', () => {
    expect(webUrlSchema.safeParse('javascript:alert(1)').success).toBe(false);
    expect(webUrlSchema.safeParse('data:text/html,<script>alert(1)</script>').success).toBe(false);
  });
});
