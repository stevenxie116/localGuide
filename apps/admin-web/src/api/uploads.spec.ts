import { describe, expect, it, vi } from 'vitest';

const post = vi.fn();

vi.mock('./http', () => ({
  http: {
    post,
  },
}));

describe('uploads api', () => {
  it('uploads an admin image as multipart form data', async () => {
    post.mockResolvedValue({
      data: {
        data: {
          filename: 'cover.jpg',
          url: '/uploads/admin/images/cover.jpg',
        },
      },
    });
    const { uploadAdminImage } = await import('./uploads');
    const file = new File(['image'], 'cover.jpg', { type: 'image/jpeg' });

    const result = await uploadAdminImage(file);

    expect(result.url).toBe('/uploads/admin/images/cover.jpg');
    expect(post).toHaveBeenCalledWith(
      '/admin/uploads/images',
      expect.any(FormData),
      expect.objectContaining({
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }),
    );
    const formData = post.mock.calls[0]?.[1] as FormData;
    expect(formData.get('file')).toBe(file);
  });
});
