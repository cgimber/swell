globalThis.fetch = async () => ({ ok: false, status: 403, text: async () => 'Forbidden' });
